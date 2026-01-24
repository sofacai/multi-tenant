using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using MimeKit;
using SaasFactory.Application.Common.Interfaces;

namespace SaasFactory.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;

    public EmailService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task SendInvitationEmailAsync(string toEmail, string firstName, string tenantName, string invitationLink, CancellationToken cancellationToken = default)
    {
        var subject = $"Invitación a {tenantName}";
        var body = $@"
            <h2>Hola {firstName},</h2>
            <p>Has sido invitado a unirte a <strong>{tenantName}</strong>.</p>
            <p>Haz clic en el siguiente enlace para activar tu cuenta:</p>
            <p><a href='{invitationLink}'>Activar mi cuenta</a></p>
            <p>Este enlace expirará en 7 días.</p>
            <p>Si no esperabas esta invitación, puedes ignorar este correo.</p>
        ";

        await SendEmailAsync(toEmail, subject, body, cancellationToken);
    }

    public async Task SendPasswordResetEmailAsync(string toEmail, string firstName, string resetLink, CancellationToken cancellationToken = default)
    {
        var subject = "Restablecer contraseña";
        var body = $@"
            <h2>Hola {firstName},</h2>
            <p>Recibimos una solicitud para restablecer tu contraseña.</p>
            <p>Haz clic en el siguiente enlace para crear una nueva contraseña:</p>
            <p><a href='{resetLink}'>Restablecer contraseña</a></p>
            <p>Este enlace expirará en 1 hora.</p>
            <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
        ";

        await SendEmailAsync(toEmail, subject, body, cancellationToken);
    }

    public async Task SendWelcomeEmailAsync(string toEmail, string firstName, string tenantName, CancellationToken cancellationToken = default)
    {
        var subject = $"Bienvenido a {tenantName}";
        var body = $@"
            <h2>Bienvenido {firstName}!</h2>
            <p>Tu cuenta en <strong>{tenantName}</strong> ha sido activada exitosamente.</p>
            <p>Ya puedes iniciar sesión y comenzar a usar la plataforma.</p>
        ";

        await SendEmailAsync(toEmail, subject, body, cancellationToken);
    }

    public async Task<bool> TestConnectionAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            using var client = new SmtpClient();
            var smtpSettings = _configuration.GetSection("SmtpSettings");

            await client.ConnectAsync(
                smtpSettings["Host"],
                int.Parse(smtpSettings["Port"] ?? "587"),
                smtpSettings.GetValue<bool>("EnableSsl") ? SecureSocketOptions.StartTls : SecureSocketOptions.None,
                cancellationToken);

            await client.AuthenticateAsync(
                smtpSettings["Username"],
                smtpSettings["Password"],
                cancellationToken);

            await client.DisconnectAsync(true, cancellationToken);
            return true;
        }
        catch
        {
            return false;
        }
    }

    public async Task SendEmailAsync(string toEmail, string subject, string htmlBody, CancellationToken cancellationToken = default)
    {
        var smtpSettings = _configuration.GetSection("SmtpSettings");

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(smtpSettings["FromName"], smtpSettings["FromEmail"]));
        message.To.Add(MailboxAddress.Parse(toEmail));
        message.Subject = subject;

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = htmlBody
        };
        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient();
        await client.ConnectAsync(
            smtpSettings["Host"],
            int.Parse(smtpSettings["Port"] ?? "587"),
            smtpSettings.GetValue<bool>("EnableSsl") ? SecureSocketOptions.StartTls : SecureSocketOptions.None,
            cancellationToken);

        await client.AuthenticateAsync(
            smtpSettings["Username"],
            smtpSettings["Password"],
            cancellationToken);

        await client.SendAsync(message, cancellationToken);
        await client.DisconnectAsync(true, cancellationToken);
    }
}
