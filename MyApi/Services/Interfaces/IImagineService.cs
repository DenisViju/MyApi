using MyApi.Common;

namespace MyApi.Services.Interfaces
{
    public interface IImagineService
    {
        Task<Result<string>> SalveazaImagineAsync(IFormFile imagine, CancellationToken cancellationToken);
        Result<bool> StergeImagine(string imagineUrl);
        Result<string> MutaImagineInCarantina(string imagineUrl);
        Result<bool> RestaureazaImagineDinCarantina(string numeFisier);
        Result<bool> StergeImagineDinCarantina(string numeFisier);
    }
}
