using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Erp.Core.Data.Migrations;

/// <inheritdoc />
public partial class InitialSystemSettings : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "SystemSettings",
            columns: table => new
            {
                Id = table.Column<int>(type: "int", nullable: false),
                CompanyName = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                CompanyAddress = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: true),
                CurrencyCode = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false, defaultValue: "JOD"),
                CurrencyDecimals = table.Column<byte>(type: "tinyint", nullable: false, defaultValue: (byte)3),
                WorkshopLabel = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false, defaultValue: "مشغل"),
                ShowroomLabel = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false, defaultValue: "معرض"),
                BackEntryWindowHours = table.Column<int>(type: "int", nullable: false, defaultValue: 24),
                WasteThresholdPercent = table.Column<decimal>(type: "decimal(5,2)", precision: 5, scale: 2, nullable: false, defaultValue: 7.00m),
                FeatureFlagsJson = table.Column<string>(type: "nvarchar(max)", nullable: false, defaultValue: "{}"),
                LogoUrl = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                UpdatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_SystemSettings", x => x.Id);
                table.CheckConstraint("CK_SystemSettings_BackEntryWindowHours", "[BackEntryWindowHours] > 0");
                table.CheckConstraint("CK_SystemSettings_CurrencyDecimals", "[CurrencyDecimals] BETWEEN 0 AND 4");
                table.CheckConstraint("CK_SystemSettings_FeatureFlagsJson", "ISJSON([FeatureFlagsJson]) = 1");
                table.CheckConstraint("CK_SystemSettings_SingleRow", "[Id] = 1");
                table.CheckConstraint("CK_SystemSettings_WasteThresholdPercent", "[WasteThresholdPercent] >= 0 AND [WasteThresholdPercent] <= 100");
            });
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "SystemSettings");
    }
}
