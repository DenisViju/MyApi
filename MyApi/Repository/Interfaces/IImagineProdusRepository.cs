using MyApi.Models;

namespace MyApi.Repository.Interfaces
{
    public interface IImagineProdusRepository
    {
        Task<List<ImagineProdus>> ObtineImaginiAsync(int produsId,CancellationToken cancellationToken);
        Task<ImagineProdus?> ObtineImagineAsync(int produsId, int imagineId, CancellationToken cancellationToken);
        Task<ImagineProdus?> ObtineImaginePrincipalaAsync(int produsId, CancellationToken cancellationToken);
        Task<ImagineProdus> AdaugaImagineAsync(ImagineProdus imagine,CancellationToken cancellationToken);
        Task StergeImagineAsync(ImagineProdus imagine, CancellationToken cancellationToken);
        Task<bool> SeteazaImaginePrincipalaAsync(int produsId, int imagineId, CancellationToken cancellationToken);
    }
}