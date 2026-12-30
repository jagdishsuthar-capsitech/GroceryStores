using GroceryAppy.DTOs.Orders;

namespace GroceryAppy.Services.Interfaces;

public interface IOrderService
{
    Task<OrderResponseDto> CreateAsync(string customerId, CreateOrderDto dto, CancellationToken cancellationToken = default);
    Task<List<OrderResponseDto>> GetByCustomerIdAsync(string customerId, CancellationToken cancellationToken = default);
    Task<List<OrderResponseDto>> GetAllAsync(CancellationToken cancellationToken = default);
}
