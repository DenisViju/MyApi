
namespace MyApi.Models
{
    public class ImagineProdus
    {
        public int Id { get; set; }

        public string ImagineUrl { get; set; } = string.Empty;

        public bool EstePrincipala { get; set; } 

        public int ProdusId { get; set; }

        public Produs? Produs { get; set; }
    }
}
