using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SaasFactory.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class MakeInvitedByIdNullable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_invitations_users_invited_by_id",
                table: "invitations");

            migrationBuilder.AlterColumn<Guid>(
                name: "invited_by_id",
                table: "invitations",
                type: "uniqueidentifier",
                nullable: true,
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier");

            migrationBuilder.AddForeignKey(
                name: "FK_invitations_users_invited_by_id",
                table: "invitations",
                column: "invited_by_id",
                principalTable: "users",
                principalColumn: "id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_invitations_users_invited_by_id",
                table: "invitations");

            migrationBuilder.AlterColumn<Guid>(
                name: "invited_by_id",
                table: "invitations",
                type: "uniqueidentifier",
                nullable: false,
                defaultValue: new Guid("00000000-0000-0000-0000-000000000000"),
                oldClrType: typeof(Guid),
                oldType: "uniqueidentifier",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_invitations_users_invited_by_id",
                table: "invitations",
                column: "invited_by_id",
                principalTable: "users",
                principalColumn: "id",
                onDelete: ReferentialAction.Restrict);
        }
    }
}
