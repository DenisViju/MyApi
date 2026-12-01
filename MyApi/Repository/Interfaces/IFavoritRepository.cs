using MyApi.Models;

namespace MyApi.Repository.Interfaces
{
    public interface IFavoritRepository
    {
        Task<List<Favorit>> ObtineFavoriteleUseruluiAsync(int userId, CancellationToken cancellationToken);
        Task<Favorit?> ObtineFavoritAsync(int userId, int produsId, CancellationToken cancellationToken);
        Task<Favorit> AdaugaFavoritAsync(Favorit favoritNou, CancellationToken cancellationToken);
        Task StergeFavoritAsync(Favorit favorit, CancellationToken cancellationToken);


    }
}
