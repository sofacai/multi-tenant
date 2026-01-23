using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Infrastructure.Persistence.Configurations;

public class SmtpSettingConfiguration : IEntityTypeConfiguration<SmtpSetting>
{
    public void Configure(EntityTypeBuilder<SmtpSetting> builder)
    {
        builder.ToTable("smtp_settings");

        builder.HasKey(s => s.Id);

        builder.Property(s => s.Id)
            .HasColumnName("id");

        builder.Property(s => s.Host)
            .HasColumnName("host")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(s => s.Port)
            .HasColumnName("port")
            .IsRequired();

        builder.Property(s => s.Username)
            .HasColumnName("username")
            .HasMaxLength(255);

        builder.Property(s => s.PasswordEncrypted)
            .HasColumnName("password_encrypted")
            .HasMaxLength(500);

        builder.Property(s => s.FromEmail)
            .HasColumnName("from_email")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(s => s.FromName)
            .HasColumnName("from_name")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(s => s.EnableSsl)
            .HasColumnName("enable_ssl")
            .IsRequired();

        builder.Property(s => s.IsConfigured)
            .HasColumnName("is_configured")
            .IsRequired();

        builder.Property(s => s.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();
    }
}
