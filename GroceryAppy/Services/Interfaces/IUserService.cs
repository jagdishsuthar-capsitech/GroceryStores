using GroceryAppy.DTOs.Users;
using GroceryAppy.DTOs.Auth;

namespace GroceryAppy.Services.Interfaces;

public interface IUserService
{
    Task<bool> CreateStoreOwnerAsync(CreateStoreOwnerDto dto, CancellationToken cancellationToken = default);
    Task<bool> RegisterCustomerAsync(RegisterDto dto, CancellationToken cancellationToken = default);
    Task<List<UserResponseDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<UserResponseDto?> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<bool> UpdateAsync(string id, UpdateUserDto dto, CancellationToken cancellationToken = default);
    Task<bool> SetActiveAsync(string id, bool isActive, CancellationToken cancellationToken = default);
}