using Microsoft.AspNetCore.Mvc;
using SaasFactory.Application.Features.Auth.Commands.ForgotPassword;
using SaasFactory.Application.Features.Auth.Commands.GoogleLogin;
using SaasFactory.Application.Features.Auth.Commands.Login;
using SaasFactory.Application.Features.Auth.Commands.RefreshToken;
using SaasFactory.Application.Features.Auth.Commands.Register;
using SaasFactory.Application.Features.Auth.Commands.ResetPassword;
using SaasFactory.Application.Features.Auth.DTOs;

namespace SaasFactory.API.Controllers;

[ApiController]
[Route("api/v1/{slug}/auth")]
public class AuthController : BaseApiController
{
    /// <summary>
    /// Login with email and password
    /// </summary>
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login(string slug, [FromBody] LoginRequest request)
    {
        var command = new LoginCommand(slug, request.Email, request.Password);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return Unauthorized(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Register with invitation token
    /// </summary>
    [HttpPost("register/{token}")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Register(string slug, string token, [FromBody] RegisterRequest request)
    {
        var command = new RegisterCommand(
            slug,
            token,
            request.FirstName,
            request.LastName,
            request.Password
        );
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Created("", result);
    }

    /// <summary>
    /// Refresh access token
    /// </summary>
    [HttpPost("refresh-token")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RefreshToken(string slug, [FromBody] RefreshTokenRequest request)
    {
        var command = new RefreshTokenCommand(slug, request.RefreshToken);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return Unauthorized(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Request password reset
    /// </summary>
    [HttpPost("forgot-password")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> ForgotPassword(string slug, [FromBody] ForgotPasswordRequest request)
    {
        var command = new ForgotPasswordCommand(slug, request.Email);
        var result = await Mediator.Send(command);
        return Ok(result);
    }

    /// <summary>
    /// Reset password with token
    /// </summary>
    [HttpPost("reset-password")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> ResetPassword(string slug, [FromBody] ResetPasswordRequest request)
    {
        var command = new ResetPasswordCommand(slug, request.Token, request.Password);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return BadRequest(result);
        }

        return Ok(result);
    }

    /// <summary>
    /// Login or register with Google OAuth
    /// </summary>
    [HttpPost("google")]
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GoogleLogin(string slug, [FromBody] GoogleLoginRequest request)
    {
        var command = new GoogleLoginCommand(slug, request.IdToken, request.InvitationToken);
        var result = await Mediator.Send(command);

        if (!result.Success)
        {
            return Unauthorized(result);
        }

        return Ok(result);
    }
}
