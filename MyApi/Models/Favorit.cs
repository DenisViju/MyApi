namespace MyApi.Models
{
    public class Favorit
    {
        public int Id { get; set; }

        public int UserId { get; set; }
        public User User { get; set; } = null!;

        public int ProdusId { get; set; }
        public Produs Produs { get; set; } = null!;

        public DateTime DataAdaugarii { get; set; }


    }
}
