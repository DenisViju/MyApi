using MyApi.Common;
using MyApi.DTOs.Favorit;

namespace MyApi.Services.Interfaces
{
    public interface IFavoritService
    {
        Task<Result<List<FavoritDto>>> ObtineFavoriteleUseruluiAsync(int  userId, CancellationToken cancellationToken);
        Task<Result<FavoritDto>> AdaugaFavoritAsync
            (FavoritCreateDto favoritCreateDto, int userId, CancellationToken cancellationToken);
        Task<Result<bool>> StergeFavoritAsync(int produsId, int userId, CancellationToken cancellationToken);


    }
}
