using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyApi.Migrations
{
    /// <inheritdoc />
    public partial class AdaugaImaginiProdus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ImagineUrl",
                table: "Produse");

            migrationBuilder.CreateTable(
                name: "ImaginiProduse",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ImagineUrl = table.Column<string>(type: "nvarchar(300)", maxLength: 300, nullable: false),
                    EstePrincipala = table.Column<bool>(type: "bit", nullable: false),
                    ProdusId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_ImaginiProduse", x => x.Id);
                    table.ForeignKey(
                        name: "FK_ImaginiProduse_Produse_ProdusId",
                        column: x => x.ProdusId,
                        principalTable: "Produse",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ImaginiProduse_ProdusId",
                table: "ImaginiProduse",
                column: "ProdusId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "ImaginiProduse");

            migrationBuilder.AddColumn<string>(
                name: "ImagineUrl",
                table: "Produse",
                type: "nvarchar(300)",
                maxLength: 300,
                nullable: true);
        }
    }
}
