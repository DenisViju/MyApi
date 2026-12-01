using MyApi.DTOs.Favorit;
using MyApi.Models;

namespace MyApi.Mappers
{
    public class FavoritMapper
    {
        public static FavoritDto ToDto(Favorit favorit)
        {
            return new FavoritDto
            {
                Id = favorit.Id,
                ProdusId = favorit.ProdusId,
                NumeProdus =favorit.Produs.Nume,
                Pret = favorit.Produs.Pret,
                Stoc = favorit.Produs.Stoc,
                ImagineUrl = favorit.Produs.Imagini
                    .FirstOrDefault(i => i.EstePrincipala)?.ImagineUrl,
            };
        }
    }
}
