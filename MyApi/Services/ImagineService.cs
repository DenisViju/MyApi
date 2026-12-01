using MyApi.Common;
using MyApi.Enums;
using MyApi.Services.Interfaces;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.PixelFormats;

namespace MyApi.Services

{
    public class ImagineService : IImagineService
    {
        private readonly IWebHostEnvironment environment;

        public ImagineService(IWebHostEnvironment environment)
        {
            this.environment = environment;
        }

        public async Task<Result<string>> SalveazaImagineAsync(IFormFile imagine, CancellationToken cancellationToken)
        {
            if (imagine == null || imagine.Length == 0)
            {
                return Result<string>.Fail(
                    "Imaginea nu este valida.",
                    ResultErrorType.BadRequest);
            }

            const long dimensiuneMaxima = 5 * 1024 * 1024;

            if (imagine.Length > dimensiuneMaxima)
            {
                return Result<string>.Fail(
                    "Imaginea nu poate depasi 5 MB.",
                    ResultErrorType.BadRequest);
            }

            if (!Path.GetExtension(imagine.FileName)
                .Equals(".webp", StringComparison.OrdinalIgnoreCase))
            {
                return Result<string>.Fail(
                   "Sunt acceptate doar imagini in format WebP.",
                   ResultErrorType.BadRequest);
            }

            await using var stream = imagine.OpenReadStream();

            var header = new byte[12];
            var bytesRead = await stream.ReadAsync(
                header.AsMemory(0, 12),
                cancellationToken);

            bool esteWebp =
                bytesRead == 12 &&
                header[0] == 'R' &&
                header[1] == 'I' &&
                header[2] == 'F' &&
                header[3] == 'F' &&
                header[8] == 'W' &&
                header[9] == 'E' &&
                header[10] == 'B' &&
                header[11] == 'P';

            if (!esteWebp)
            {
                return Result<string>.Fail(
                    "Fisierul nu este o imagine WebP valida.",
                    ResultErrorType.BadRequest);
            }

            try
            {
                stream.Position = 0;

                var info = await Image.IdentifyAsync(stream, cancellationToken);

                if (info == null)
                {
                    return Result<string>.Fail(
                        "Imaginea nu poate fi identificata.",
                        ResultErrorType.BadRequest);
                }

                const int dimensiuneMaximaLatura = 8000;
                const long numarMaximPixeli = 25_000_000;

                long numarPixeli = (long)info.Width * info.Height;

                if (info.Width > dimensiuneMaximaLatura ||
                    info.Height > dimensiuneMaximaLatura ||
                    numarPixeli > numarMaximPixeli)
                {
                    return Result<string>.Fail(
                        "Dimensiunile imaginii sunt prea mari.",
                        ResultErrorType.BadRequest);
                }

                stream.Position = 0;

                using var decodedImage = await Image.LoadAsync<Rgba32>(
                    stream,
                    cancellationToken);
            }
            catch (OperationCanceledException)
            {
                throw;
            }
            catch (UnknownImageFormatException)
            {
                return Result<string>.Fail(
                    "Formatul imaginii nu este valid.",
                    ResultErrorType.BadRequest);
            }
            catch (InvalidImageContentException)
            {
                return Result<string>.Fail(
                    "Imaginea este corupta sau nu poate fi decodata.",
                    ResultErrorType.BadRequest);
            }

            var director = Path.Combine(environment.WebRootPath, "images", "products");

            Directory.CreateDirectory(director);

            var numeFisier = $"{Guid.NewGuid()}.webp";
            var caleFisier = Path.Combine(director, numeFisier);

            stream.Position = 0;

            await using var fileStream = new FileStream(
                caleFisier,
                FileMode.CreateNew,
                FileAccess.Write,
                FileShare.None);

            await stream.CopyToAsync(fileStream, cancellationToken);

            string imagineUrl = $"/images/products/{numeFisier}";
            return Result<string>.Ok(imagineUrl);
        }

        public Result<bool> StergeImagine(string imagineUrl)
        {
            const string prefix = "/images/products/";

            if (string.IsNullOrWhiteSpace(imagineUrl) || !imagineUrl.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return Result<bool>.Fail(
                    "Adresa imaginii nu este valida.",
                    ResultErrorType.BadRequest);
            }

            string numeFisier = imagineUrl.Substring(prefix.Length);

            if (string.IsNullOrWhiteSpace(numeFisier) ||
                numeFisier != Path.GetFileName(numeFisier) ||
                !Path.GetExtension(numeFisier).Equals(
                    ".webp", StringComparison.OrdinalIgnoreCase))
            {
                return Result<bool>.Fail(
                    "Numele fisierului nu este valid",
                    ResultErrorType.BadRequest);
            }

            string caleFisier = Path.Combine(environment.WebRootPath, "images", "products", numeFisier);

            try
            {
                if (File.Exists(caleFisier))
                {
                    File.Delete(caleFisier);
                }
                return Result<bool>.Ok(true);
            }
            catch (IOException)
            {
                return Result<bool>.Fail(
                    "Imaginea nu a putut fi stearsa.",
                    ResultErrorType.Conflict);
            }
            catch (UnauthorizedAccessException)
            {
                return Result<bool>.Fail(
                    "Nu exista permisiuni pentru stergerea imaginii.",
                    ResultErrorType.Conflict);
            }

        }

        public Result<string> MutaImagineInCarantina(string imagineUrl)
        {
            const string prefix = "/images/products/";

            if (string.IsNullOrWhiteSpace(imagineUrl) ||
                !imagineUrl.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return Result<string>.Fail(
                    "Adresa imaginii nu este valida.",
                    ResultErrorType.BadRequest);
            }

            string numeFisier = imagineUrl.Substring(prefix.Length);

            if (string.IsNullOrWhiteSpace(numeFisier) ||
                numeFisier != Path.GetFileName(numeFisier) ||
                !Path.GetExtension(numeFisier).Equals(
                    ".webp", StringComparison.OrdinalIgnoreCase))
            {
                return Result<string>.Fail(
                    "Numele fisierului nu este valid.",
                    ResultErrorType.BadRequest);
            }

            string directorImagini = Path.Combine(
                environment.WebRootPath, "images", "products");

            string caleImagine = Path.Combine(directorImagini, numeFisier);

            string directorCarantina = Path.Combine(
                Path.GetDirectoryName(environment.WebRootPath) ?? environment.ContentRootPath,
                "App_Data", "ImageQuarantine");

            try
            {
                if (!File.Exists(caleImagine))
                {
                    return Result<string>.Ok(string.Empty);
                }

                Directory.CreateDirectory(directorCarantina);

                string caleCarantina = Path.Combine(directorCarantina, numeFisier);

                if (File.Exists(caleCarantina))
                {
                    return Result<string>.Fail(
                        "Imaginea exista deja in carantina.",
                        ResultErrorType.Conflict);
                }

                File.Move(caleImagine, caleCarantina);

                return Result<string>.Ok(numeFisier);
            }
            catch (IOException)
            {
                return Result<string>.Fail(
                    "Imaginea nu a putut fi mutata in carantina.",
                    ResultErrorType.Conflict);
            }
            catch (UnauthorizedAccessException)
            {
                return Result<string>.Fail(
                    "Nu exista permisiuni pentru mutarea imaginii.",
                    ResultErrorType.Conflict);
            }
        }

        public Result<bool> RestaureazaImagineDinCarantina(string numeFisier)
        {
            if (string.IsNullOrWhiteSpace(numeFisier) ||
                numeFisier != Path.GetFileName(numeFisier) ||
                !Path.GetExtension(numeFisier).Equals(
                    ".webp", StringComparison.OrdinalIgnoreCase))
            {
                return Result<bool>.Fail(
                    "Numele fisierului nu este valid.",
                    ResultErrorType.BadRequest);
            }

            string directorImagini = Path.Combine(
                environment.WebRootPath, "images", "products");

            string directorCarantina = Path.Combine(
                Path.GetDirectoryName(environment.WebRootPath) ?? environment.ContentRootPath,
                "App_Data", "ImageQuarantine");

            string caleImagine = Path.Combine(directorImagini, numeFisier);
            string caleCarantina = Path.Combine(directorCarantina, numeFisier);

            try
            {
                if (!File.Exists(caleCarantina))
                {
                    return Result<bool>.Fail(
                        "Imaginea nu a fost gasita in carantina.",
                        ResultErrorType.NotFound);
                }

                if (File.Exists(caleImagine))
                {
                    return Result<bool>.Fail(
                        "Exista deja o imagine cu acest nume.",
                        ResultErrorType.Conflict);
                }

                Directory.CreateDirectory(directorImagini);

                File.Move(caleCarantina, caleImagine);

                return Result<bool>.Ok(true);
            }
            catch (IOException)
            {
                return Result<bool>.Fail(
                    "Imaginea nu a putut fi restaurata.",
                    ResultErrorType.Conflict);
            }
            catch (UnauthorizedAccessException)
            {
                return Result<bool>.Fail(
                    "Nu exista permisiuni pentru restaurarea imaginii.",
                    ResultErrorType.Conflict);
            }
        }

        public Result<bool> StergeImagineDinCarantina(string numeFisier)
        {
            if (string.IsNullOrWhiteSpace(numeFisier) ||
                numeFisier != Path.GetFileName(numeFisier) ||
                !Path.GetExtension(numeFisier).Equals(
                    ".webp", StringComparison.OrdinalIgnoreCase))
            {
                return Result<bool>.Fail(
                    "Numele fisierului nu este valid.",
                    ResultErrorType.BadRequest);
            }

            string directorCarantina = Path.Combine(
                Path.GetDirectoryName(environment.WebRootPath) ?? environment.ContentRootPath,
                "App_Data", "ImageQuarantine");

            string caleCarantina = Path.Combine(directorCarantina, numeFisier);

            try
            {
                if (File.Exists(caleCarantina))
                {
                    File.Delete(caleCarantina);
                }

                return Result<bool>.Ok(true);
            }
            catch (IOException)
            {
                return Result<bool>.Fail(
                    "Imaginea nu a putut fi stearsa din carantina.",
                    ResultErrorType.Conflict);
            }
            catch (UnauthorizedAccessException)
            {
                return Result<bool>.Fail(
                    "Nu exista permisiuni pentru stergerea imaginii din carantina.",
                    ResultErrorType.Conflict);
            }
        }
    }
}
