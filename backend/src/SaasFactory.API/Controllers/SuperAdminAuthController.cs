using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SaasFactory.Application.Common.Interfaces;
using SaasFactory.Application.Common.Models;
using SaasFactory.Application.Features.Auth.DTOs;
using SaasFactory.Domain.Enums;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/admin/auth")]
public class SuperAdminAuthController : ControllerBase
{
    private readonly IApplicationDbContext _context;
    private readonly ITokenService _tokenService;
    private readonly IDateTimeService _dateTimeService;

    public SuperAdminAuthController(
        IApplicationDbContext context,
        ITokenService tokenService,
        IDateTimeService dateTimeService)
    {
        _context = context;
        _tokenService = tokenService;
        _dateTimeService = dateTimeService;
    }

    /// <summary>
    /// Login for SuperAdmin (no tenant required)
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(Result<LoginResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        // Find SuperAdmin user by email
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower() && u.Role == UserRole.SuperAdmin);

        if (user == null)
        {
            return Unauthorized(Result<LoginResponse>.Fail("Credenciales inválidas"));
        }

        // Verify password
        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(Result<LoginResponse>.Fail("Credenciales inválidas"));
        }

        // Check status
        if (user.Status != UserStatus.Active)
        {
            return Unauthorized(Result<LoginResponse>.Fail("Usuario inactivo"));
        }

        // Generate tokens (null tenant for SuperAdmin)
        var accessToken = _tokenService.GenerateAccessToken(user, null);
        var refreshToken = _tokenService.GenerateRefreshToken();

        // Save refresh token
        var refreshTokenEntity = new Domain.Entities.RefreshToken
        {
            UserId = user.Id,
            Token = HashToken(refreshToken),
            ExpiresAt = _dateTimeService.UtcNow.AddDays(7),
            CreatedAt = _dateTimeService.UtcNow
        };

        _context.RefreshTokens.Add(refreshTokenEntity);

        // Update last login
        user.LastLoginAt = _dateTimeService.UtcNow;

        await _context.SaveChangesAsync(default);

        // Build response
        var response = new LoginResponse(
            AccessToken: accessToken,
            RefreshToken: refreshToken,
            ExpiresIn: 1800,
            User: new UserDto(
                Id: user.Id,
                Email: user.Email,
                FirstName: user.FirstName,
                LastName: user.LastName,
                Role: user.Role.ToString(),
                Tenant: null
            )
        );

        return Ok(Result<LoginResponse>.Ok(response));
    }

    private static string HashToken(string token)
    {
        using var sha256 = System.Security.Cryptography.SHA256.Create();
        var bytes = System.Text.Encoding.UTF8.GetBytes(token);
        var hash = sha256.ComputeHash(bytes);
        return Convert.ToBase64String(hash);
    }
}
