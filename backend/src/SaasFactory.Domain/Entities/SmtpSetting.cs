namespace SaasFactory.Domain.Entities;

public class SmtpSetting
{
    public Guid Id { get; set; }
    public string Host { get; set; } = string.Empty;
    public int Port { get; set; } = 587;
    public string? Username { get; set; }
    public string? PasswordEncrypted { get; set; }
    public string FromEmail { get; set; } = string.Empty;
    public string FromName { get; set; } = string.Empty;
    public bool EnableSsl { get; set; } = true;
    public bool IsConfigured { get; set; }
    public DateTime UpdatedAt { get; set; }
}
