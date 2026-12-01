using Microsoft.EntityFrameworkCore;
using MyApi.Common;
using MyApi.DTOs.Produs;
using MyApi.Enums;
using MyApi.Models;
using MyApi.Repository.Interfaces;
using MyApi.Services.Interfaces;

namespace MyApi.Services
{
    public class ProdusService : IProdusService
    {
        private readonly IProdusRepository repository;
        private readonly IImagineService imagineService;
        public ProdusService(IProdusRepository repository, IImagineService imagineService   )
        {
            this.repository = repository;
            this.imagineService = imagineService;
        }

        public async Task<Result<PagedResult<ProdusDto>>> ObtineToateProduseleAsync(
            ProdusFiltruDto filtru, int page, int pageSize, CancellationToken cancellationToken)
        {
            if (page < 1)
            {
                return Result<PagedResult<ProdusDto>>.Fail(
                    "Pagina trebuie sa fie cel putin 1.",
                    ResultErrorType.BadRequest);
            }

            if (pageSize < 1 || pageSize > 100)
            {
                return Result<PagedResult<ProdusDto>>.Fail(
                    "pageSize trebuie sa fie intre 1 și 100.",
                    ResultErrorType.BadRequest
                    );
                    
            }
            PagedResult<ProdusDto> result = await repository
                .ObtineToateProduseleAsync(filtru, page, pageSize, cancellationToken);

            return Result<PagedResult<ProdusDto>>.Ok(result);
        }
        public async Task<Result<Produs>> ObtineProdusAsync(int id, CancellationToken cancellationToken)
        {
            var produs = await repository.ObtineProdusAsync(id, cancellationToken);

            if (produs == null)
            {
                return Result<Produs>.Fail(
                    "Produsul nu exista",
                    ResultErrorType.NotFound);
            }
                
            return Result<Produs>.Ok(produs);
                
        }

        public async Task<Result<Produs>> AdaugaProdusAsync(Produs produs, CancellationToken cancellationToken)
        {
            Categorie? categorie = await repository.GasesteCategorieAsync(produs.CategorieId, cancellationToken);
            if (categorie == null)
            {
                return Result<Produs>.Fail(
                    "Nu exista aceasta categorie pentru produs",
                    ResultErrorType.NotFound);
            }
                
            bool exista = await repository.ExistaProdusCuNumeleAsync(produs.Nume!, cancellationToken);
            if (exista)
            {
                return Result<Produs>.Fail(
                    "Exista deja un produs cu acest nume.",
                    ResultErrorType.Conflict);
            }

            Produs produsSalvat = await repository.AdaugaProdusAsync(produs, cancellationToken);


            return Result<Produs>.Ok(produsSalvat);
        }

        public async Task<Result<Produs>> ActualizeazaProdusAsync
            (int id, Produs produsActualizat, CancellationToken cancellationToken) 
        {
             

            Produs? produs = await repository.ObtineProdusAsync(id, cancellationToken);
            if (produs == null)
            {
                return Result<Produs>.Fail(
                    "Produsul nu exista",
                    ResultErrorType.NotFound);
            }

            Categorie? categorie =
                await repository.GasesteCategorieAsync(produsActualizat.CategorieId, cancellationToken);

            if (categorie == null)
            {
                return Result<Produs>.Fail(
                   "Nu exista aceasta categorie pentru produs",
                   ResultErrorType.NotFound);
            }

            bool exista = await repository.ExistaAltProdusCuNumeleAsync(produsActualizat.Nume!, id, cancellationToken);
            if (exista)
            {
                return Result<Produs>.Fail(
                    "Exista deja un produs cu acest nume",
                    ResultErrorType.Conflict);
                   
            }


            Produs? produsSalvat = new Produs();
            try
            {
                produsSalvat = await repository.ActualizeazaProdusAsync(id, produsActualizat, cancellationToken);
            }
            catch (DbUpdateConcurrencyException)
            {
                return Result<Produs>.Fail(
                    "Produsul a fost modificat sau sters de un alt utilizator intre timp. " +
                    "Va rugam sa reincarcati pagina si sa incercati din nou.",
                    ResultErrorType.Conflict);
            }
            if (produsSalvat == null)
            {
                return Result<Produs>.Fail(
                    "Produsul nu a putut fi actualizat.",
                    ResultErrorType.NotFound);
            }




            return Result<Produs>.Ok(produsSalvat);
        }

        public async Task<Result<bool>> StergeProdusAsync(int id, CancellationToken cancellationToken)
        {
            Produs? produs = await repository.ObtineProdusAsync(id, cancellationToken);
            if (produs == null)
            {
                return Result<bool>.Fail(
                    "Produsul nu exista",
                    ResultErrorType.NotFound);
            }

            bool esteInComenzi = await repository.AreElementeComandaAsync(id, cancellationToken);
            if (esteInComenzi)
            {
                return Result<bool>.Fail(
                    "Produsul nu poate fi sters deoarece apare in comenzi existente.",
                    ResultErrorType.Conflict);
            }

            List<string> imaginiMutateInCarantina = new List<string>();

            foreach (var imagine in produs.Imagini)
            {
                Result<string> rezultatMutare = imagineService.MutaImagineInCarantina(imagine.ImagineUrl);

                if (!rezultatMutare.Success)
                {
                    foreach (string numeFisier in imaginiMutateInCarantina)
                    {
                        imagineService.RestaureazaImagineDinCarantina(numeFisier);
                    }

                    return Result<bool>.Fail(
                        rezultatMutare.Error!,
                        rezultatMutare.ErrorType);
                }

                if (!string.IsNullOrEmpty(rezultatMutare.Data))
                {
                    imaginiMutateInCarantina.Add(rezultatMutare.Data);
                }
            }

            try
            {
                bool sters = await repository.StergeProdusAsync(id, cancellationToken);

                if (!sters)
                {
                    foreach (string numeFisier in imaginiMutateInCarantina)
                    {
                        imagineService.RestaureazaImagineDinCarantina(numeFisier);
                    }

                    return Result<bool>.Fail(
                        "Produsul nu a putut fi sters.",
                        ResultErrorType.NotFound);
                }
            }
            catch (DbUpdateException)
            {
                foreach (string numeFisier in imaginiMutateInCarantina)
                {
                    imagineService.RestaureazaImagineDinCarantina(numeFisier);
                }

                return Result<bool>.Fail(
                    "Produsul nu poate fi sters deoarece este folosit de o comanda.",
                    ResultErrorType.Conflict);
            }
            catch
            {
                foreach (string numeFisier in imaginiMutateInCarantina)
                {
                    imagineService.RestaureazaImagineDinCarantina(numeFisier);
                }

                throw;
            }

            foreach (string numeFisier in imaginiMutateInCarantina)
            {
                imagineService.StergeImagineDinCarantina(numeFisier);
            }

            return Result<bool>.Ok(true);

        }
        
    }
}
