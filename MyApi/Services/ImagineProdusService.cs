using MyApi.Common;
using MyApi.DTOs.Produs;
using MyApi.Enums;
using MyApi.Mappers;
using MyApi.Models;
using MyApi.Repository.Interfaces;
using MyApi.Services.Interfaces;

namespace MyApi.Services
{
    public class ImagineProdusService : IImagineProdusService
    {
        private readonly IImagineProdusRepository repository;
        private readonly IProdusRepository produsRepository;
        private readonly IImagineService imagineService;

        public ImagineProdusService
            (IImagineProdusRepository repository, IImagineService imagineService, IProdusRepository produsRepository)
        {
            this.repository = repository;
            this.imagineService = imagineService;
            this.produsRepository = produsRepository;
        }

        public async Task<Result<List<ImagineProdusDto>>> ObtineImaginiAsync
            (int produsId, CancellationToken cancellationToken)
        {
            Produs? produs = await produsRepository.ObtineProdusAsync(produsId, cancellationToken);

            if (produs == null)
            {
                return Result<List<ImagineProdusDto>>.Fail(
                    "Produsul nu a fost gasit",
                    ResultErrorType.NotFound);
            }

            List<ImagineProdus> imagini = await repository.ObtineImaginiAsync(produsId, cancellationToken);

            var imaginiDto = imagini
                .Select(i => ImagineProdusMapper.ToDto(i))
                .ToList();

            return Result<List<ImagineProdusDto>>.Ok(imaginiDto);
        }

        public async Task<Result<ImagineProdusDto>> ObtineImagineAsync
            (int produsId, int imagineId, CancellationToken cancellationToken)
        {
            ImagineProdus? imagineProdus = await repository.ObtineImagineAsync(produsId, imagineId, cancellationToken);
            if(imagineProdus == null)
            {
                return Result<ImagineProdusDto>.Fail(
                    "Imaginea nu a fost gasita",
                    ResultErrorType.NotFound);
            }

            return Result<ImagineProdusDto>.Ok(ImagineProdusMapper.ToDto(imagineProdus));
        }


        public async Task<Result<ImagineProdusDto>> AdaugaImagineAsync
            (int produsId, IFormFile imagine, CancellationToken cancellationToken)
        {
            Produs? produs = await produsRepository.ObtineProdusAsync(produsId, cancellationToken);
            if (produs == null)
            {
                return Result<ImagineProdusDto>.Fail(
                    "Produsul nu a fost gasit",
                    ResultErrorType.NotFound);
            }
            var result = await imagineService.SalveazaImagineAsync(imagine, cancellationToken);
            if(!result.Success)
            {
                return Result<ImagineProdusDto>.Fail(result.Error!, result.ErrorType);
            }

            string imagineUrl = result.Data!;
            try
            {
                List<ImagineProdus> imagini = await repository.ObtineImaginiAsync(produsId, cancellationToken);

                bool estePrincipala = imagini.Count == 0;

                var imagineProdus = new ImagineProdus
                {
                    ImagineUrl = imagineUrl,
                    EstePrincipala = estePrincipala,
                    ProdusId = produsId
                };

                ImagineProdus imagineNoua = await repository.AdaugaImagineAsync(imagineProdus, cancellationToken);

                return Result<ImagineProdusDto>.Ok(ImagineProdusMapper.ToDto(imagineNoua));
            }
            catch
            {
                imagineService.StergeImagine(imagineUrl);
                throw;
            }
        }


        public async Task<Result<bool>> StergeImagineAsync
            (int produsId, int imagineId, CancellationToken cancellationToken)
        {
            ImagineProdus? imagineProdus = await repository.ObtineImagineAsync(
                produsId, imagineId, cancellationToken);

            if (imagineProdus == null)
            {
                return Result<bool>.Fail(
                    "Imaginea sau produsul nu exista",
                    ResultErrorType.NotFound);
            }

            ImagineProdus? imaginePrincipala = await repository.ObtineImaginePrincipalaAsync(
                produsId, cancellationToken);

            bool stergemImagineaPrincipala =
                imaginePrincipala != null &&
                imaginePrincipala.Id == imagineProdus.Id;

            List<ImagineProdus> imaginiRamase = new List<ImagineProdus>();

            if (stergemImagineaPrincipala)
            {
                imaginiRamase = await repository.ObtineImaginiAsync(
                    produsId, cancellationToken);

                imaginiRamase = imaginiRamase
                    .Where(i => i.Id != imagineId)
                    .ToList();
            }

            // Mutam imaginea in carantina inainte de stergerea din baza de date
            var rezultatMutare = imagineService.MutaImagineInCarantina(
                imagineProdus.ImagineUrl);

            if (!rezultatMutare.Success)
            {
                return Result<bool>.Fail(
                    rezultatMutare.Error!,
                    rezultatMutare.ErrorType);
            }

            bool imagineMutataInCarantina = !string.IsNullOrEmpty(rezultatMutare.Data);

            bool imagineNouaSetataCaPrincipala = false;

            ImagineProdus? nouaImaginePrincipala = null;

            try
            {
                // Daca stergem imaginea principala, promovam alta imagine
                if (stergemImagineaPrincipala && imaginiRamase.Count > 0)
                {
                    nouaImaginePrincipala = imaginiRamase
                        .OrderBy(i => i.Id)
                        .First();

                    bool actualizareReusita = await repository.SeteazaImaginePrincipalaAsync(
                        produsId, nouaImaginePrincipala.Id, cancellationToken);

                    if (!actualizareReusita)
                    {
                        if (imagineMutataInCarantina)
                        {
                            imagineService.RestaureazaImagineDinCarantina(
                                rezultatMutare.Data!);
                        }

                        return Result<bool>.Fail(
                            "Nu s-a putut seta o noua imagine principala.",
                            ResultErrorType.Conflict);
                    }

                    imagineNouaSetataCaPrincipala = true;
                }

                // Stergem inregistrarea din baza de date.
                await repository.StergeImagineAsync(
                    imagineProdus, cancellationToken);

                return Result<bool>.Ok(true);
            }
            catch
            {
                // Daca operatia din baza de date esueaza
                // incercam sa restauram imaginea principala initiala
                if (imagineNouaSetataCaPrincipala)
                {
                    await repository.SeteazaImaginePrincipalaAsync(
                        produsId, imagineId, cancellationToken);
                }

                // Restauram fisierul din carantina.
                if (imagineMutataInCarantina)
                {
                    imagineService.RestaureazaImagineDinCarantina(
                        rezultatMutare.Data!);
                }

                throw;
            }
        }


        public async Task<Result<bool>> SeteazaImaginePrincipalaAsync
            (int produsId, int imagineId, CancellationToken cancellationToken)
        {
           if(!await repository.SeteazaImaginePrincipalaAsync(produsId, imagineId, cancellationToken))
            {
                return Result<bool>.Fail(
                    "Imaginea nu a fost gasita",
                    ResultErrorType.NotFound);
            }

            return Result<bool>.Ok(true);
            
        }
    }
}
