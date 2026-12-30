using GroceryAppy.DTOs.Orders;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryAppy.Services;

public class OrderService : IOrderService
{
    private readonly IMongoCollection<Order> _orders;
    private readonly IMongoCollection<User> _users;
    private readonly IMongoCollection<Store> _stores;
    private readonly IMongoCollection<Inventory> _inventory;
    private readonly IMongoCollection<Product> _products;
    private readonly ILogger<OrderService> _logger;

    public OrderService(
        IMongoCollection<Order> orders,
        IMongoCollection<User> users,
        IMongoCollection<Store> stores,
        IMongoCollection<Inventory> inventory,
        IMongoCollection<Product> products,
        ILogger<OrderService> logger)
    {
        _orders = orders;
        _users = users;
        _stores = stores;
        _inventory = inventory;
        _products = products;
        _logger = logger;
    }

    public async Task<OrderResponseDto> CreateAsync(
        string customerId, CreateOrderDto dto, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(dto);
        if (!ObjectId.TryParse(customerId, out var customerObjectId))
            throw new ArgumentException("Invalid customer ID.");
        if (!ObjectId.TryParse(dto.StoreId, out var storeObjectId))
            throw new ArgumentException("Invalid store ID.");
        if (string.IsNullOrWhiteSpace(dto.DeliveryAddress) ||
            dto.DeliveryAddress.Trim().Length < 5 ||
            dto.DeliveryAddress.Trim().Length > 250)
            throw new ArgumentException("Delivery address must contain between 5 and 250 characters.");
        if (dto.Items == null || dto.Items.Count == 0 || dto.Items.Count > 50)
            throw new ArgumentException("An order must contain between 1 and 50 items.");

        var customer = await _users.Find(user =>
                user.Id == customerObjectId.ToString() &&
                user.Role == "Customer" &&
                user.IsActive)
            .FirstOrDefaultAsync(cancellationToken);
        if (customer == null)
            throw new KeyNotFoundException("Active customer account not found.");

        var store = await _stores.Find(item =>
                item.Id == storeObjectId.ToString() &&
                item.IsActive)
            .FirstOrDefaultAsync(cancellationToken);
        if (store == null)
            throw new KeyNotFoundException("Store not found or inactive.");

        var requests = dto.Items;
        var normalizedIds = new List<string>(requests.Count);
        foreach (var request in requests)
        {
            if (!ObjectId.TryParse(request.InventoryId, out var inventoryObjectId))
                throw new ArgumentException("Invalid inventory ID.");
            if (request.Quantity < 1 || request.Quantity > 100)
                throw new ArgumentException("Each item quantity must be between 1 and 100.");
            normalizedIds.Add(inventoryObjectId.ToString());
        }

        if (normalizedIds.Distinct(StringComparer.Ordinal).Count() != normalizedIds.Count)
            throw new ArgumentException("Each inventory item can appear only once in an order.");

        var inventoryItems = await _inventory.Find(item =>
                item.StoreId == store.Id &&
                normalizedIds.Contains(item.Id))
            .ToListAsync(cancellationToken);
        if (inventoryItems.Count != requests.Count)
            throw new KeyNotFoundException("One or more items are no longer available at this store.");

        var productIds = inventoryItems.Select(item => item.ProductId).ToList();
        var products = await _products.Find(product =>
                product.IsActive &&
                productIds.Contains(product.Id!))
            .ToListAsync(cancellationToken);
        if (products.Count != inventoryItems.Count)
            throw new KeyNotFoundException("One or more products are no longer available.");

        var quantityByInventory = requests
            .Select((item, index) => new { Id = normalizedIds[index], item.Quantity })
            .ToDictionary(item => item.Id, item => item.Quantity, StringComparer.Ordinal);
        var productById = products.ToDictionary(product => product.Id!, StringComparer.Ordinal);
        var orderItems = inventoryItems.Select(item =>
        {
            var quantity = quantityByInventory[item.Id];
            var product = productById[item.ProductId];
            return new OrderItem
            {
                ProductId = product.Id!,
                ProductName = product.Name,
                ImageUrl = product.ImageUrl,
                Quantity = quantity,
                UnitPrice = item.Price,
                LineTotal = item.Price * quantity
            };
        }).ToList();

        var order = new Order
        {
            Id = ObjectId.GenerateNewId().ToString(),
            CustomerId = customer.Id!,
            CustomerName = customer.Name,
            StoreId = store.Id,
            StoreName = store.Name,
            DeliveryAddress = dto.DeliveryAddress.Trim(),
            Items = orderItems,
            Total = orderItems.Sum(item => item.LineTotal),
            CreatedAt = DateTime.UtcNow
        };

        var reserved = new List<(string InventoryId, int Quantity)>();
        try
        {
            foreach (var item in inventoryItems)
            {
                var quantity = quantityByInventory[item.Id];
                var filter = Builders<Inventory>.Filter.And(
                    Builders<Inventory>.Filter.Eq(stock => stock.Id, item.Id),
                    Builders<Inventory>.Filter.Eq(stock => stock.StoreId, store.Id),
                    Builders<Inventory>.Filter.Gte(stock => stock.Stock, quantity));
                var update = Builders<Inventory>.Update.Inc(stock => stock.Stock, -quantity);
                var result = await _inventory.UpdateOneAsync(
                    filter, update, cancellationToken: cancellationToken);
                if (result.MatchedCount == 0)
                    throw new InvalidOperationException(
                        $"Not enough stock for {productById[item.ProductId].Name}.");
                reserved.Add((item.Id, quantity));
            }

            await _orders.InsertOneAsync(order, cancellationToken: cancellationToken);
        }
        catch (Exception exception) when (
            exception is MongoException or BsonException or InvalidOperationException or OperationCanceledException)
        {
            await RestoreStockAsync(reserved, exception);
            throw;
        }

        return MapToResponseDto(order);
    }

    public async Task<List<OrderResponseDto>> GetByCustomerIdAsync(
        string customerId, CancellationToken cancellationToken = default)
    {
        if (!ObjectId.TryParse(customerId, out var objectId))
            throw new ArgumentException("Invalid customer ID.");
        var orders = await _orders.Find(order =>
                order.CustomerId == objectId.ToString())
            .SortByDescending(order => order.CreatedAt)
            .Limit(200)
            .ToListAsync(cancellationToken);
        return orders.Select(MapToResponseDto).ToList();
    }

    public async Task<List<OrderResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var orders = await _orders.Find(Builders<Order>.Filter.Empty)
            .SortByDescending(order => order.CreatedAt)
            .Limit(500)
            .ToListAsync(cancellationToken);
        return orders.Select(MapToResponseDto).ToList();
    }

    private async Task RestoreStockAsync(
        List<(string InventoryId, int Quantity)> reserved,
        Exception originalException)
    {
        foreach (var reservation in reserved)
        {
            try
            {
                await _inventory.UpdateOneAsync(
                    item => item.Id == reservation.InventoryId,
                    Builders<Inventory>.Update.Inc(
                        item => item.Stock, reservation.Quantity),
                    cancellationToken: CancellationToken.None);
            }
            catch (MongoException rollbackException)
            {
                _logger.LogError(
                    rollbackException,
                    "Could not restore stock for inventory {InventoryId} after order failure {OrderFailure}.",
                    reservation.InventoryId,
                    originalException.GetType().Name);
            }
        }
    }

    private static OrderResponseDto MapToResponseDto(Order order) => new()
    {
        Id = order.Id,
        CustomerId = order.CustomerId,
        CustomerName = order.CustomerName,
        StoreId = order.StoreId,
        StoreName = order.StoreName,
        DeliveryAddress = order.DeliveryAddress,
        Items = order.Items.Select(item => new OrderItemResponseDto
        {
            ProductId = item.ProductId,
            ProductName = item.ProductName,
            ImageUrl = item.ImageUrl,
            Quantity = item.Quantity,
            UnitPrice = item.UnitPrice,
            LineTotal = item.LineTotal
        }).ToList(),
        Total = order.Total,
        Status = order.Status,
        CreatedAt = order.CreatedAt
    };
}
