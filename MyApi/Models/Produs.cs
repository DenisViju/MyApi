namespace MyApi.Models
{
    public class Produs
    {
        public int Id { get; set; }
        public string Nume { get; set; } = string.Empty;
        public decimal Pret { get; set; }
        public int Stoc {  get; set; }
        public string Descriere { get; set; } = string.Empty;
        public int CategorieId { get; set; }
        public Categorie? Categorie { get; set; }

        public ICollection<ElementComanda> ElementeComanda { get; set; } = [];
        public ICollection<ImagineProdus> Imagini { get; set; } = [];
        public byte[] RowVersion { get; set; } = [];

    }
}
