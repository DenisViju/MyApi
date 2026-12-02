using Microsoft.EntityFrameworkCore;
using MyApi.Data;
using MyApi.Models;
using MyApi.Repository.Interfaces;

namespace MyApi.Repository
{
    public class FavoritRepository : IFavoritRepository
    {
        private readonly AplicatieDbContext context;

        public FavoritRepository(AplicatieDbContext context)
        {
            this.context = context;
        }

        public async Task<List<Favorit>> ObtineFavoriteleUseruluiAsync
             (int userId, CancellationToken cancellationToken)
        {
            return await context.Favorite
                .AsNoTracking()
                .Where(f => f.UserId == userId)
                .Include(f => f.Produs)
                    .ThenInclude(p => p.Imagini)
                .ToListAsync(cancellationToken);
        }

        public async Task<Favorit?> ObtineFavoritAsync
            (int userId, int produsId, CancellationToken cancellationToken)
        {
            return await context.Favorite
                .FirstOrDefaultAsync(f => f.UserId == userId && f.ProdusId == produsId, cancellationToken);
        }

        public async Task<Favorit> AdaugaFavoritAsync
            (Favorit favorit, CancellationToken cancellationToken)
        {
            context.Favorite.Add(favorit);

            await context.SaveChangesAsync(cancellationToken);

            return await context.Favorite
                .AsNoTracking()
                .Include(f => f.Produs)
                    .ThenInclude(p => p.Imagini)
                .FirstAsync(f => f.Id == favorit.Id, cancellationToken);
        }

        public async Task StergeFavoritAsync(Favorit favorit, CancellationToken cancellationToken)
        {
            context.Favorite.Remove(favorit);

            await context.SaveChangesAsync(cancellationToken);
        }
    }
}
