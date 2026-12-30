using System.Security.Claims;
using GroceryAppy.DTOs.Orders;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GroceryAppy.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrderController : ControllerBase
{
    private readonly IOrderService _orderService;

    public OrderController(IOrderService orderService)
    {
        _orderService = orderService;
    }

    [HttpPost("checkout")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<OrderResponseDto>>> Checkout(
        [FromBody] CreateOrderDto dto,
        CancellationToken cancellationToken)
    {
        var customerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(customerId))
            return Unauthorized();

        try
        {
            var order = await _orderService.CreateAsync(customerId, dto, cancellationToken);
            return StatusCode(StatusCodes.Status201Created,
                new ApiResponse<OrderResponseDto>
                {
                    Status = true,
                    Message = "Order placed successfully.",
                    Result = order,
                    HttpStatusCode = StatusCodes.Status201Created
                });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ApiResponse<OrderResponseDto>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status400BadRequest
            });
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new ApiResponse<OrderResponseDto>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status404NotFound
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ApiResponse<OrderResponseDto>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status409Conflict
            });
        }
    }

    [HttpGet("mine")]
    [Authorize(Roles = "Customer")]
    public async Task<ActionResult<ApiResponse<List<OrderResponseDto>>>> GetMine(
        CancellationToken cancellationToken)
    {
        var customerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrWhiteSpace(customerId))
            return Unauthorized();

        var orders = await _orderService.GetByCustomerIdAsync(customerId, cancellationToken);
        return Ok(new ApiResponse<List<OrderResponseDto>>
        {
            Status = true,
            Message = "Orders retrieved successfully.",
            Result = orders,
            HttpStatusCode = StatusCodes.Status200OK
        });
    }

    [HttpGet]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<List<OrderResponseDto>>>> GetAll(
        CancellationToken cancellationToken)
    {
        var orders = await _orderService.GetAllAsync(cancellationToken);
        return Ok(new ApiResponse<List<OrderResponseDto>>
        {
            Status = true,
            Message = "Orders retrieved successfully.",
            Result = orders,
            HttpStatusCode = StatusCodes.Status200OK
        });
    }
}
