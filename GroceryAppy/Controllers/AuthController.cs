using GroceryAppy.DTOs.Auth;
using GroceryAppy.DTOs.Users;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace GroceryAppy.Controllers;

// Handles user authentication.
[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly IUserService _userService;

    // Inject the authentication service.
    public AuthController(IAuthService authService, IUserService userService)
    {
        _authService = authService;
        _userService = userService;
    }

    [AllowAnonymous]
    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<object?>>> Register(
        [FromBody] RegisterDto registerDto,
        CancellationToken cancellationToken)
    {
        try
        {
            await _userService.RegisterCustomerAsync(registerDto, cancellationToken);
            return StatusCode(StatusCodes.Status201Created,
                new ApiResponse<object?>
                {
                    Status = true,
                    Message = "Account created. You can now sign in.",
                    HttpStatusCode = StatusCodes.Status201Created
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

    // POST: api/auth/login
    // Allow users to log in without an existing JWT.
    [AllowAnonymous]
    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<LoginResponseDto>>> Login(
        LoginDto loginDto) // [FromBody]
    {
        // Authenticate the user and generate a JWT.
        var result = await _authService.LoginAsync(loginDto);

        if (result == null)
        {
            return Unauthorized(new ApiResponse<LoginResponseDto>
            {
                Status = false,
                Message = "Invalid email or password.",
                HttpStatusCode = StatusCodes.Status401Unauthorized
            });
        }

        // Return the authentication token and basic user information.
        return Ok(new ApiResponse<LoginResponseDto>
        {
            Status = true,
            Message = "Login successful.",
            Result = result,
            HttpStatusCode = StatusCodes.Status200OK 
        });
    }
}
