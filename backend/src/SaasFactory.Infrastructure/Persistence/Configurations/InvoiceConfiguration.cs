using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SaasFactory.Domain.Entities;

namespace SaasFactory.Infrastructure.Persistence.Configurations;

public class InvoiceConfiguration : IEntityTypeConfiguration<Invoice>
{
    public void Configure(EntityTypeBuilder<Invoice> builder)
    {
        builder.ToTable("invoices");

        builder.HasKey(i => i.Id);

        builder.Property(i => i.Id)
            .HasColumnName("id");

        builder.Property(i => i.TenantId)
            .HasColumnName("tenant_id")
            .IsRequired();

        builder.Property(i => i.InvoiceNumber)
            .HasColumnName("invoice_number")
            .HasMaxLength(50)
            .IsRequired();

        builder.Property(i => i.PeriodStart)
            .HasColumnName("period_start")
            .IsRequired();

        builder.Property(i => i.PeriodEnd)
            .HasColumnName("period_end")
            .IsRequired();

        builder.Property(i => i.Amount)
            .HasColumnName("amount")
            .HasPrecision(18, 2)
            .IsRequired();

        builder.Property(i => i.Status)
            .HasColumnName("status")
            .HasMaxLength(20)
            .HasConversion<string>()
            .IsRequired();

        builder.Property(i => i.DueDate)
            .HasColumnName("due_date")
            .IsRequired();

        builder.Property(i => i.PaidAt)
            .HasColumnName("paid_at");

        builder.Property(i => i.PaymentMethod)
            .HasColumnName("payment_method")
            .HasMaxLength(100);

        builder.Property(i => i.PaymentReference)
            .HasColumnName("payment_reference")
            .HasMaxLength(200);

        builder.Property(i => i.Notes)
            .HasColumnName("notes")
            .HasMaxLength(1000);

        builder.Property(i => i.ReminderSentAt)
            .HasColumnName("reminder_sent_at");

        builder.Property(i => i.PaymentConfirmationSentAt)
            .HasColumnName("payment_confirmation_sent_at");

        builder.Property(i => i.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(i => i.UpdatedAt)
            .HasColumnName("updated_at");

        // Indexes
        builder.HasIndex(i => i.TenantId)
            .HasDatabaseName("IX_invoices_tenant_id");

        builder.HasIndex(i => i.Status)
            .HasDatabaseName("IX_invoices_status");

        builder.HasIndex(i => i.InvoiceNumber)
            .IsUnique()
            .HasDatabaseName("IX_invoices_invoice_number");

        builder.HasIndex(i => i.DueDate)
            .HasDatabaseName("IX_invoices_due_date");

        // Relationships
        builder.HasOne(i => i.Tenant)
            .WithMany(t => t.Invoices)
            .HasForeignKey(i => i.TenantId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
