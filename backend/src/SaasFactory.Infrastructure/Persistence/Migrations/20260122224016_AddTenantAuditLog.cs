using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFactory.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddTenantAuditLog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TenantAuditLogs",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    TenantId = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    EventType = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: false),
                    OldValue = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    NewValue = table.Column<string>(type: "nvarchar(2000)", maxLength: 2000, nullable: true),
                    Reason = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    PerformedById = table.Column<Guid>(type: "uniqueidentifier", nullable: true),
                    PerformedByEmail = table.Column<string>(type: "nvarchar(255)", maxLength: 255, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TenantAuditLogs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TenantAuditLogs_tenants_TenantId",
                        column: x => x.TenantId,
                        principalTable: "tenants",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_TenantAuditLogs_users_PerformedById",
                        column: x => x.PerformedById,
                        principalTable: "users",
                        principalColumn: "id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_TenantAuditLogs_CreatedAt",
                table: "TenantAuditLogs",
                column: "CreatedAt");

            migrationBuilder.CreateIndex(
                name: "IX_TenantAuditLogs_EventType",
                table: "TenantAuditLogs",
                column: "EventType");

            migrationBuilder.CreateIndex(
                name: "IX_TenantAuditLogs_PerformedById",
                table: "TenantAuditLogs",
                column: "PerformedById");

            migrationBuilder.CreateIndex(
                name: "IX_TenantAuditLogs_TenantId",
                table: "TenantAuditLogs",
                column: "TenantId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TenantAuditLogs");
        }
    }
}
