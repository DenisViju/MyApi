using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MyApi.Migrations
{
    /// <inheritdoc />
    public partial class AdaugaIndexUnicImaginePrincipala : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ImaginiProduse_ProdusId",
                table: "ImaginiProduse");

            migrationBuilder.CreateIndex(
                name: "IX_ImaginiProduse_ProdusId",
                table: "ImaginiProduse",
                column: "ProdusId",
                unique: true,
                filter: "[EstePrincipala] = 1");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ImaginiProduse_ProdusId",
                table: "ImaginiProduse");

            migrationBuilder.CreateIndex(
                name: "IX_ImaginiProduse_ProdusId",
                table: "ImaginiProduse",
                column: "ProdusId");
        }
    }
}
