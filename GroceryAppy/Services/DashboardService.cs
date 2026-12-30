using GroceryAppy.DTOs.Dashboard;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryAppy.Services;

public class DashboardService : IDashboardService
{
    private readonly IMongoCollection<User> _users;
    private readonly IMongoCollection<Store> _stores;
    private readonly IMongoCollection<Product> _products;
    private readonly IMongoCollection<Inventory> _inventory;

    public DashboardService(
        IMongoCollection<User> users,
        IMongoCollection<Store> stores,
        IMongoCollection<Product> products,
        IMongoCollection<Inventory> inventory)
    {
        _users = users;
        _stores = stores;
        _products = products;
        _inventory = inventory;
    }

    public async Task<DashboardResponseDto> GetAsync(
        string? ownerId, bool isAdmin, CancellationToken cancellationToken = default)
    {
        var normalizedOwnerId = string.Empty;
        if (!isAdmin)
        {
            if (!ObjectId.TryParse(ownerId, out var ownerObjectId))
                return new DashboardResponseDto();
            normalizedOwnerId = ownerObjectId.ToString();
        }

        var storeFilter = Builders<Store>.Filter.Eq(store => store.IsActive, true);
        if (!isAdmin)
            storeFilter &= Builders<Store>.Filter.Eq(
                store => store.OwnerId, normalizedOwnerId);

        var activeStores = await _stores.Find(storeFilter).ToListAsync(cancellationToken);
        var storeIds = activeStores.Select(store => store.Id).ToList();
        List<Inventory> inventoryItems = storeIds.Count == 0
            ? new List<Inventory>()
            : await _inventory.Find(item => storeIds.Contains(item.StoreId))
                .ToListAsync(cancellationToken);

        var allUsersFilter = Builders<User>.Filter.Ne(user => user.Role, "Admin");
        var activeProductsFilter = Builders<Product>.Filter.Eq(product => product.IsActive, true);
        var activeStoresFilter = Builders<Store>.Filter.Eq(store => store.IsActive, true);
        var totalUsers = isAdmin
            ? await _users.CountDocumentsAsync(allUsersFilter, cancellationToken: cancellationToken)
            : 0;
        var totalStores = isAdmin
            ? await _stores.CountDocumentsAsync(
                Builders<Store>.Filter.Empty, cancellationToken: cancellationToken)
            : activeStores.Count;
        var totalProducts = isAdmin
            ? await _products.CountDocumentsAsync(
                Builders<Product>.Filter.Empty, cancellationToken: cancellationToken)
            : await _products.CountDocumentsAsync(
                activeProductsFilter, cancellationToken: cancellationToken);
        var totalInventoryItems = isAdmin
            ? await _inventory.CountDocumentsAsync(
                Builders<Inventory>.Filter.Empty, cancellationToken: cancellationToken)
            : inventoryItems.Count;
        var allStoresActiveCount = isAdmin
            ? await _stores.CountDocumentsAsync(
                activeStoresFilter, cancellationToken: cancellationToken)
            : activeStores.Count;

        return new DashboardResponseDto
        {
            TotalUsers = totalUsers,
            TotalStores = totalStores,
            TotalProducts = totalProducts,
            TotalInventoryItems = totalInventoryItems,
            ActiveStores = allStoresActiveCount,
            LowStockItems = isAdmin ? 0 : inventoryItems.Count(item => item.Stock > 0 && item.Stock <= 10),
            OutOfStockItems = isAdmin ? 0 : inventoryItems.Count(item => item.Stock == 0),
            InventoryValue = isAdmin ? 0 : inventoryItems.Sum(item => item.Price * item.Stock)
        };
    }
}
