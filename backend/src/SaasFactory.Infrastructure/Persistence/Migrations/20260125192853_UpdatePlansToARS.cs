using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFactory.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class UpdatePlansToARS : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Update existing plans to Argentine Pesos
            migrationBuilder.Sql(@"
                UPDATE plans SET price = 15000, currency = 'ARS' WHERE id = '11111111-1111-1111-1111-111111111111';
                UPDATE plans SET price = 35000, currency = 'ARS' WHERE id = '22222222-2222-2222-2222-222222222222';
                UPDATE plans SET price = 75000, currency = 'ARS' WHERE id = '33333333-3333-3333-3333-333333333333';
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Revert to USD prices
            migrationBuilder.Sql(@"
                UPDATE plans SET price = 29.99, currency = 'USD' WHERE id = '11111111-1111-1111-1111-111111111111';
                UPDATE plans SET price = 79.99, currency = 'USD' WHERE id = '22222222-2222-2222-2222-222222222222';
                UPDATE plans SET price = 199.99, currency = 'USD' WHERE id = '33333333-3333-3333-3333-333333333333';
            ");
        }
    }
}
