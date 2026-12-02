using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Erp.Core.Data.Migrations;

/// <inheritdoc />
public partial class AddUnits : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Units",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                Name = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                NormalizedName = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                Symbol = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                IsActive = table.Column<bool>(type: "bit", nullable: false, defaultValue: true),
                CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Units", x => x.Id);
                table.CheckConstraint("CK_Units_Name_NotEmpty", "LEN(LTRIM(RTRIM([Name]))) > 0");
                table.CheckConstraint("CK_Units_Symbol_NotEmpty", "LEN(LTRIM(RTRIM([Symbol]))) > 0");
            });

        migrationBuilder.CreateIndex(
            name: "UX_Units_NormalizedName",
            table: "Units",
            column: "NormalizedName",
            unique: true);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "Units");
    }
}
