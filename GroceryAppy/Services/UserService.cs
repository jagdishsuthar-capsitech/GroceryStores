using System.ComponentModel.DataAnnotations;
using System.Text;
using GroceryAppy.DTOs.Auth;
using GroceryAppy.DTOs.Users;
using GroceryAppy.Models;
using GroceryAppy.Services.Interfaces;
using MongoDB.Bson;
using MongoDB.Driver;

namespace GroceryAppy.Services;

public class UserService : IUserService
{
    private readonly IMongoCollection<User> _users;

    public UserService(IMongoCollection<User> users)
    {
        _users = users;
    }

    public async Task<bool> CreateStoreOwnerAsync(
        CreateStoreOwnerDto dto, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(dto);
        return await CreateAsync(
            dto.Name, dto.Email, dto.Password, "StoreOwner", cancellationToken);
    }

    public async Task<bool> RegisterCustomerAsync(
        RegisterDto dto, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(dto);
        return await CreateAsync(
            dto.Name, dto.Email, dto.Password, "Customer", cancellationToken);
    }

    public async Task<List<UserResponseDto>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        var users = await _users
            .Find(user => user.Role != "Admin")
            .SortBy(user => user.Name)
            .ThenBy(user => user.Id)
            .Limit(500)
            .ToListAsync(cancellationToken);

        return users.Select(MapToResponseDto).ToList();
    }

    public async Task<UserResponseDto?> GetByIdAsync(
        string id, CancellationToken cancellationToken = default)
    {
        if (!ObjectId.TryParse(id, out var objectId))
            return null;

        var user = await _users.Find(user =>
                user.Id == objectId.ToString() &&
                user.Role != "Admin")
            .FirstOrDefaultAsync(cancellationToken);

        return user == null ? null : MapToResponseDto(user);
    }

    public async Task<bool> UpdateAsync(
        string id, UpdateUserDto dto, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(dto);
        if (!ObjectId.TryParse(id, out var objectId))
            return false;

        var name = dto.Name?.Trim();
        var email = dto.Email?.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(name) || name.Length < 2 || name.Length > 100)
            throw new ArgumentException("Name must contain between 2 and 100 characters.");
        if (string.IsNullOrWhiteSpace(email) || !new EmailAddressAttribute().IsValid(email))
            throw new ArgumentException("Please provide a valid email address.");

        var normalizedId = objectId.ToString();
        var duplicate = await _users.Find(user =>
                user.Email == email && user.Id != normalizedId)
            .FirstOrDefaultAsync(cancellationToken);
        if (duplicate != null)
            throw new InvalidOperationException("A user with this email already exists.");

        var filter = Builders<User>.Filter.And(
            Builders<User>.Filter.Eq(user => user.Id, normalizedId),
            Builders<User>.Filter.Ne(user => user.Role, "Admin"));
        var update = Builders<User>.Update
            .Set(user => user.Name, name)
            .Set(user => user.Email, email);

        try
        {
            return (await _users.UpdateOneAsync(
                filter, update, cancellationToken: cancellationToken)).MatchedCount > 0;
        }
        catch (MongoWriteException ex)
            when (ex.WriteError?.Category == ServerErrorCategory.DuplicateKey)
        {
            throw new InvalidOperationException("A user with this email already exists.", ex);
        }
    }

    public async Task<bool> SetActiveAsync(
        string id, bool isActive, CancellationToken cancellationToken = default)
    {
        if (!ObjectId.TryParse(id, out var objectId))
            return false;

        var filter = Builders<User>.Filter.And(
            Builders<User>.Filter.Eq(user => user.Id, objectId.ToString()),
            Builders<User>.Filter.Ne(user => user.Role, "Admin"));
        var update = Builders<User>.Update.Set(user => user.IsActive, isActive);
        return (await _users.UpdateOneAsync(
            filter, update, cancellationToken: cancellationToken)).MatchedCount > 0;
    }

    private async Task<bool> CreateAsync(
        string? rawName, string? rawEmail, string? password, string role,
        CancellationToken cancellationToken)
    {
        var name = rawName?.Trim();
        var email = rawEmail?.Trim().ToLowerInvariant();
        if (string.IsNullOrWhiteSpace(name) || name.Length < 2 || name.Length > 100)
            throw new ArgumentException("Name must contain between 2 and 100 characters.");
        if (string.IsNullOrWhiteSpace(email) || !new EmailAddressAttribute().IsValid(email))
            throw new ArgumentException("Please provide a valid email address.");
        if (string.IsNullOrWhiteSpace(password) ||
            password.Length < 8 ||
            Encoding.UTF8.GetByteCount(password) > 72)
            throw new ArgumentException("Password must be at least 8 characters and no more than 72 UTF-8 bytes.");

        var existingUser = await _users.Find(user => user.Email == email)
            .FirstOrDefaultAsync(cancellationToken);
        if (existingUser != null)
            throw new InvalidOperationException("A user with this email already exists.");

        var user = new User
        {
            Id = ObjectId.GenerateNewId().ToString(),
            Name = name,
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Role = role,
            IsActive = true,
            CreatedAt = DateTime.UtcNow
        };

        try
        {
            await _users.InsertOneAsync(user, cancellationToken: cancellationToken);
        }
        catch (MongoWriteException ex)
            when (ex.WriteError?.Category == ServerErrorCategory.DuplicateKey)
        {
            throw new InvalidOperationException("A user with this email already exists.", ex);
        }

        return true;
    }

    private static UserResponseDto MapToResponseDto(User user) => new()
    {
        Id = user.Id ?? string.Empty,
        Name = user.Name,
        Email = user.Email,
        Role = user.Role,
        IsActive = user.IsActive,
        CreatedAt = user.CreatedAt
    };
}