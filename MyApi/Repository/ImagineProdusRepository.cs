using Microsoft.EntityFrameworkCore;
using MyApi.Data;
using MyApi.Models;
using MyApi.Repository.Interfaces;

namespace MyApi.Repository
{
    public class ImagineProdusRepository : IImagineProdusRepository
    {
        private readonly AplicatieDbContext context;

        public ImagineProdusRepository(AplicatieDbContext context)
        {
            this.context = context;
        }

        public async Task<List<ImagineProdus>> ObtineImaginiAsync
            (int produsId, CancellationToken cancellationToken)
        {
            return await context.ImaginiProduse
                .AsNoTracking()
                .Where(i => i.ProdusId == produsId)
                .ToListAsync(cancellationToken);

        }
        public async Task<ImagineProdus?> ObtineImagineAsync
            (int produsId, int imagineId, CancellationToken cancellationToken)
        {
            return await context.ImaginiProduse
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.ProdusId == produsId && i.Id == imagineId, cancellationToken);
                    
        }

        public async Task<ImagineProdus?> ObtineImaginePrincipalaAsync
            (int produsId, CancellationToken cancellationToken)
        {
            return await context.ImaginiProduse
                .AsNoTracking()
                .FirstOrDefaultAsync(i => i.ProdusId == produsId && i.EstePrincipala, cancellationToken);
        }

        public async Task<ImagineProdus> AdaugaImagineAsync
            (ImagineProdus imagine, CancellationToken cancellationToken)
        {
            context.ImaginiProduse.Add(imagine);
            await context.SaveChangesAsync(cancellationToken);

            return imagine;
        }

        public async Task StergeImagineAsync(ImagineProdus imagine, CancellationToken cancellationToken)
        {
            context.ImaginiProduse.Remove(imagine);
            await context.SaveChangesAsync(cancellationToken);

        }

        public async Task<bool> SeteazaImaginePrincipalaAsync
            (int produsId, int imagineId, CancellationToken cancellationToken)
        {
            await using var tranzactie = await context.Database
                .BeginTransactionAsync(cancellationToken);

            var imagineNoua = await context.ImaginiProduse
                .FirstOrDefaultAsync(i => i.ProdusId == produsId && i.Id == imagineId, cancellationToken);

            if (imagineNoua == null)
            {
                return false;
            }

            var imaginePrincipala = await context.ImaginiProduse
                .FirstOrDefaultAsync(i => i.ProdusId == produsId && i.EstePrincipala, cancellationToken);

            if (imaginePrincipala != null)
            {
                imaginePrincipala.EstePrincipala = false;

                await context.SaveChangesAsync(cancellationToken);
            }

            imagineNoua.EstePrincipala = true;

            await context.SaveChangesAsync(cancellationToken);

            await tranzactie.CommitAsync(cancellationToken);

            return true;
        }
    }
}
