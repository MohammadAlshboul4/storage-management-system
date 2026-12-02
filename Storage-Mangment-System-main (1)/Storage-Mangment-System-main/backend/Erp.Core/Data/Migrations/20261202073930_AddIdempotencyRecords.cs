using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Erp.Core.Data.Migrations;

/// <inheritdoc />
public partial class AddIdempotencyRecords : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "IdempotencyRecords",
            columns: table => new
            {
                Id = table.Column<long>(type: "bigint", nullable: false)
                    .Annotation("SqlServer:Identity", "1, 1"),
                IdempotencyKey = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                RequestPath = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                HttpMethod = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                ClientCreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false),
                StatusCode = table.Column<int>(type: "int", nullable: false),
                ResponseBodyJson = table.Column<string>(type: "nvarchar(max)", nullable: true),
                CreatedAtUtc = table.Column<DateTime>(type: "datetime2", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_IdempotencyRecords", x => x.Id)
                    .Annotation("SqlServer:Clustered", true);
            });

        migrationBuilder.CreateIndex(
            name: "UX_IdempotencyRecords_Key",
            table: "IdempotencyRecords",
            column: "IdempotencyKey",
            unique: true)
            .Annotation("SqlServer:Clustered", false);
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "IdempotencyRecords");
    }
}
