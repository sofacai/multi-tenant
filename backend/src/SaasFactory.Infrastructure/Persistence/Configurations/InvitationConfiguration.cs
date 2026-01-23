using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Infrastructure.Persistence.Configurations;

public class InvitationConfiguration : IEntityTypeConfiguration<Invitation>
{
    public void Configure(EntityTypeBuilder<Invitation> builder)
    {
        builder.ToTable("invitations");

        builder.HasKey(i => i.Id);

        builder.Property(i => i.Id)
            .HasColumnName("id");

        builder.Property(i => i.TenantId)
            .HasColumnName("tenant_id")
            .IsRequired();

        builder.Property(i => i.Email)
            .HasColumnName("email")
            .HasMaxLength(255)
            .IsRequired();

        builder.Property(i => i.FirstName)
            .HasColumnName("first_name")
            .HasMaxLength(100);

        builder.Property(i => i.LastName)
            .HasColumnName("last_name")
            .HasMaxLength(100);

        builder.Property(i => i.Role)
            .HasColumnName("role")
            .HasMaxLength(20)
            .HasConversion<string>()
            .IsRequired();

        builder.Property(i => i.Token)
            .HasColumnName("token")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(i => i.ExpiresAt)
            .HasColumnName("expires_at")
            .IsRequired();

        builder.Property(i => i.InvitedById)
            .HasColumnName("invited_by_id")
            .IsRequired(false);

        builder.Property(i => i.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(i => i.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        builder.Property(i => i.AcceptedAt)
            .HasColumnName("accepted_at");

        // Ignore computed properties
        builder.Ignore(i => i.IsExpired);
        builder.Ignore(i => i.IsAccepted);
        builder.Ignore(i => i.IsPending);

        // Indexes
        builder.HasIndex(i => i.Token)
            .IsUnique()
            .HasDatabaseName("IX_invitations_token");

        builder.HasIndex(i => new { i.TenantId, i.Email })
            .HasDatabaseName("IX_invitations_tenant_email");

        // Relationships
        builder.HasOne(i => i.Tenant)
            .WithMany(t => t.Invitations)
            .HasForeignKey(i => i.TenantId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(i => i.InvitedBy)
            .WithMany(u => u.InvitationsSent)
            .HasForeignKey(i => i.InvitedById)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
