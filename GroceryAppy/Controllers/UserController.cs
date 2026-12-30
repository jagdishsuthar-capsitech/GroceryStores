using GroceryAppy.DTOs.Users;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GroceryAppy.Controllers;

// Only Admin users can manage StoreOwner accounts.
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class UserController : ControllerBase
{
    private readonly IUserService _userService;

    // Inject the user service.
    public UserController(IUserService userService)
    {
        _userService = userService;
    }

    // POST: api/user/store-owner
    // Create a new StoreOwner account.
    [HttpPost("store-owner")]
    public async Task<ActionResult<ApiResponse<object?>>> CreateStoreOwner(
        [FromBody] CreateStoreOwnerDto dto,
        CancellationToken cancellationToken)
    {
        try
        {
            // Create StoreOwner using the service.
            var result = await _userService.CreateStoreOwnerAsync(dto, cancellationToken);

            if (!result)
            {
                return BadRequest(new ApiResponse<object?>
                {
                    Status = false,
                    Message = "StoreOwner creation failed.",
                    HttpStatusCode = StatusCodes.Status400BadRequest
                });
            }

            // Return HTTP 201 when the account is created.
            return StatusCode(StatusCodes.Status201Created,
                new ApiResponse<object?>
                {
                    Status = true,
                    Message = "StoreOwner created successfully.",
                    HttpStatusCode = StatusCodes.Status201Created
                });
        }
        catch (ArgumentException ex)
        {
            // Return validation errors.
            return BadRequest(new ApiResponse<object?>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status400BadRequest
            });
        }
        catch (InvalidOperationException ex)
        {
            // Return conflict when the email already exists.
            return Conflict(new ApiResponse<object?>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status409Conflict
            });
        }
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<UserResponseDto>>>> GetAll(
        CancellationToken cancellationToken)
    {
        var users = await _userService.GetAllAsync(cancellationToken);
        return Ok(new ApiResponse<List<UserResponseDto>>
        {
            Status = true,
            Message = "Users retrieved successfully.",
            Result = users,
            HttpStatusCode = StatusCodes.Status200OK
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<UserResponseDto>>> GetById(
        string id, CancellationToken cancellationToken)
    {
        var user = await _userService.GetByIdAsync(id, cancellationToken);
        if (user == null)
            return NotFound(new ApiResponse<UserResponseDto>
            {
                Status = false,
                Message = "User not found.",
                HttpStatusCode = StatusCodes.Status404NotFound
            });

        return Ok(new ApiResponse<UserResponseDto>
        {
            Status = true,
            Message = "User retrieved successfully.",
            Result = user,
            HttpStatusCode = StatusCodes.Status200OK
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<object?>>> Update(
        string id,
        [FromBody] UpdateUserDto dto,
        CancellationToken cancellationToken)
    {
        try
        {
            if (!await _userService.UpdateAsync(id, dto, cancellationToken))
                return NotFound(new ApiResponse<object?>
                {
                    Status = false,
                    Message = "User not found.",
                    HttpStatusCode = StatusCodes.Status404NotFound
                });

            return Ok(new ApiResponse<object?>
            {
                Status = true,
                Message = "User updated successfully.",
                HttpStatusCode = StatusCodes.Status200OK
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ApiResponse<object?>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status400BadRequest
            });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ApiResponse<object?>
            {
                Status = false,
                Message = ex.Message,
                HttpStatusCode = StatusCodes.Status409Conflict
            });
        }
    }

    [HttpPatch("{id}/status")]
    public async Task<ActionResult<ApiResponse<object?>>> SetStatus(
        string id,
        [FromQuery] bool isActive,
        CancellationToken cancellationToken)
    {
        if (!await _userService.SetActiveAsync(id, isActive, cancellationToken))
            return NotFound(new ApiResponse<object?>
            {
                Status = false,
                Message = "User not found. Admin accounts cannot be changed here.",
                HttpStatusCode = StatusCodes.Status404NotFound
            });

        return Ok(new ApiResponse<object?>
        {
            Status = true,
            Message = isActive ? "User activated successfully." : "User deactivated successfully.",
            HttpStatusCode = StatusCodes.Status200OK
        });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object?>>> Delete(
        string id, CancellationToken cancellationToken)
    {
        if (!await _userService.SetActiveAsync(id, false, cancellationToken))
            return NotFound(new ApiResponse<object?>
            {
                Status = false,
                Message = "User not found. Admin accounts cannot be deleted here.",
                HttpStatusCode = StatusCodes.Status404NotFound
            });

        return Ok(new ApiResponse<object?>
        {
            Status = true,
            Message = "User deactivated successfully.",
            HttpStatusCode = StatusCodes.Status200OK
        });
    }
}
