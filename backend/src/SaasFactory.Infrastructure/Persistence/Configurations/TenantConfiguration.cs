using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Infrastructure.Persistence.Configurations;

public class TenantConfiguration : IEntityTypeConfiguration<Tenant>
{
    public void Configure(EntityTypeBuilder<Tenant> builder)
    {
        builder.ToTable("tenants");

        builder.HasKey(t => t.Id);

        builder.Property(t => t.Id)
            .HasColumnName("id");

        builder.Property(t => t.PlanId)
            .HasColumnName("plan_id")
            .IsRequired();

        builder.Property(t => t.Name)
            .HasColumnName("name")
            .HasMaxLength(200)
            .IsRequired();

        builder.Property(t => t.Slug)
            .HasColumnName("slug")
            .HasMaxLength(100)
            .IsRequired();

        builder.Property(t => t.Status)
            .HasColumnName("status")
            .HasMaxLength(20)
            .HasConversion<string>()
            .IsRequired();

        builder.Property(t => t.LogoUrl)
            .HasColumnName("logo_url")
            .HasMaxLength(500);

        builder.Property(t => t.PrimaryColor)
            .HasColumnName("primary_color")
            .HasMaxLength(7);

        builder.Property(t => t.SecondaryColor)
            .HasColumnName("secondary_color")
            .HasMaxLength(7);

        builder.Property(t => t.Address)
            .HasColumnName("address")
            .HasMaxLength(300);

        builder.Property(t => t.Phone)
            .HasColumnName("phone")
            .HasMaxLength(50);

        builder.Property(t => t.Email)
            .HasColumnName("email")
            .HasMaxLength(255);

        builder.Property(t => t.Timezone)
            .HasColumnName("timezone")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(t => t.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(t => t.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        builder.Property(t => t.AdminConfirmedAt)
            .HasColumnName("admin_confirmed_at");

        builder.Property(t => t.DeletedAt)
            .HasColumnName("deleted_at");

        // Indexes
        builder.HasIndex(t => t.Slug)
            .IsUnique()
            .HasDatabaseName("IX_tenants_slug");

        builder.HasIndex(t => t.Status)
            .HasDatabaseName("IX_tenants_status");

        // Relationships
        builder.HasOne(t => t.Plan)
            .WithMany(p => p.Tenants)
            .HasForeignKey(t => t.PlanId)
            .OnDelete(DeleteBehavior.Restrict);

        // Query filter for soft delete
        builder.HasQueryFilter(t => t.DeletedAt == null);
    }
}
