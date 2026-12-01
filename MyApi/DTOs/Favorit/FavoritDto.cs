namespace MyApi.DTOs.Favorit
{
    public class FavoritDto
    {
        public int Id { get; set; }
        public int ProdusId { get; set; }
        public string NumeProdus { get; set; } = string.Empty;
        public decimal Pret { get; set; }
        public int Stoc { get; set; }
        public string? ImagineUrl { get; set; }
        public DateTime DataAdaugarii { get; set; }

    }
}
