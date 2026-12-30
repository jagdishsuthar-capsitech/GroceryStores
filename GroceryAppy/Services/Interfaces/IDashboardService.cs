using GroceryAppy.DTOs.Dashboard;

namespace GroceryAppy.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardResponseDto> GetAsync(string? ownerId, bool isAdmin, CancellationToken cancellationToken = default);
}
