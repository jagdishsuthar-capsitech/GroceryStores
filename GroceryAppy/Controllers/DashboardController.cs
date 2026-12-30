using System.Security.Claims;
using GroceryAppy.DTOs.Dashboard;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryAppy.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,StoreOwner")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<DashboardResponseDto>>> Get(
        CancellationToken cancellationToken)
    {
        var isAdmin = User.IsInRole("Admin");
        var ownerId = isAdmin
            ? null
            : User.FindFirstValue(ClaimTypes.NameIdentifier);
        var dashboard = await _dashboardService.GetAsync(
            ownerId, isAdmin, cancellationToken);
        return Ok(new ApiResponse<DashboardResponseDto>
        {
            Status = true,
            Message = "Dashboard retrieved successfully.",
            Result = dashboard,
            HttpStatusCode = StatusCodes.Status200OK
        });
    }
}