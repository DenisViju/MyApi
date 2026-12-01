using System.ComponentModel.DataAnnotations;

namespace MyApi.DTOs.Favorit
{
    public class FavoritCreateDto
    {
        [Required]
        public int ProdusId { get; set; }
    }
}
