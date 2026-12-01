using MyApi.Common;
using MyApi.DTOs.Produs;

namespace MyApi.Services.Interfaces
{
    public interface IImagineProdusService
    {
        Task<Result<List<ImagineProdusDto>>> ObtineImaginiAsync(int produsId, CancellationToken cancellationToken);
        Task<Result<ImagineProdusDto>> ObtineImagineAsync(int produsId, int imagineId, CancellationToken cancellationToken);
        Task<Result<ImagineProdusDto>> AdaugaImagineAsync (int produsId, IFormFile imagine, CancellationToken cancellationToken);
        Task<Result<bool>> StergeImagineAsync(int produsId, int imagineId, CancellationToken cancellationToken);
        Task<Result<bool>> SeteazaImaginePrincipalaAsync (int produsId, int imagineId, CancellationToken cancellationToken);

    }
}