using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFactory.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddAdminConfirmedAtToTenant : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTime>(
                name: "admin_confirmed_at",
                table: "tenants",
                type: "datetime2",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "admin_confirmed_at",
                table: "tenants");
        }
    }
}
