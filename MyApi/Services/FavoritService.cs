using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using MyApi.Common;
using MyApi.DTOs.Favorit;
using MyApi.Models;
using MyApi.Repository.Interfaces;
using MyApi.Services.Interfaces;

namespace MyApi.Services
{
    public class FavoritService : IFavoritService
    {
        private readonly IFavoritRepository repository;
        private readonly IProdusRepository produsRepository;

        public FavoritService(IFavoritRepository repository, IProdusRepository produsRepository)
        {
            this.repository = repository;
            this.produsRepository = produsRepository;
        }

        public async Task<Result<List<FavoritDto>>> ObtineFavoriteleUseruluiAsync
            (int userId, CancellationToken cancellationToken)
        {
            List<Favorit> favorite = await repository.ObtineFavoriteleUseruluiAsync(userId, cancellationToken);

            var favoriteDto = new List<FavoritDto>();

            foreach (var favorit in favorite)
            {
                favoriteDto.Add(Mappers.FavoritMapper.ToDto(favorit));
            }
            return Result<List<FavoritDto>>.Ok(favoriteDto);
        }

        public async Task<Result<FavoritDto>> AdaugaFavoritAsync
            (FavoritCreateDto favoritCreateDto, int userId, CancellationToken cancellationToken)
        {
            Favorit favorit = new Favorit
            {
                ProdusId = favoritCreateDto.ProdusId,
                UserId = userId
            };

            Produs? produs = await produsRepository.ObtineProdusAsync(favorit.ProdusId, cancellationToken);
            if (produs == null)
            {
                return Result<FavoritDto>.Fail(
                    "Produsul nu exista",
                    Enums.ResultErrorType.NotFound);
            }

            favorit.Produs = produs;

            try
            {
                Favorit favoritNou = await repository.AdaugaFavoritAsync(
                    favorit, cancellationToken);

                return Result<FavoritDto>.Ok(
                    Mappers.FavoritMapper.ToDto(favoritNou));
            }
            catch (DbUpdateException ex)
                when (ex.InnerException is SqlException sqlEx &&
                      (sqlEx.Number == 2601 || sqlEx.Number == 2627))
            {
                return Result<FavoritDto>.Fail(
                    "Produsul este deja la favorite",
                    Enums.ResultErrorType.Conflict);
            }

        }

        public async Task<Result<bool>> StergeFavoritAsync(int produsId, int userId, CancellationToken cancellationToken)
        {
            Favorit? favorit = await repository.ObtineFavoritAsync(userId, produsId, cancellationToken);

            if (favorit == null)
            {
                return Result<bool>.Fail(
                    "Produsul nu exista la favorite",
                    Enums.ResultErrorType.NotFound);
            }

            await repository.StergeFavoritAsync(favorit, cancellationToken);

            return Result<bool>.Ok(true);

        }
    }
}
