
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApi.DTOs.Produs;
using MyApi.Services.Interfaces;

namespace MyApi.Controllers
{
    [ApiController]
    [Route("api/produse/{produsId:int}/imagini")]
    public class ImagineProdusController : BaseController
    {
        private readonly IImagineProdusService imagineProdusService;

        public ImagineProdusController(IImagineProdusService imagineProdusService)
        {
            this.imagineProdusService = imagineProdusService;
        }

        [HttpGet]
        public async Task<ActionResult<List<ImagineProdusDto>>>
            ObtineImagini(int produsId, CancellationToken cancellationToken)
        {
            var result = await imagineProdusService.ObtineImaginiAsync(produsId, cancellationToken);

            if (!result.Success)
                return HandleError(result.ErrorType, result.Error);

            return Ok(result.Data);
        }

        [HttpGet("{imagineId:int}")]
        public async Task<ActionResult<ImagineProdusDto>>
            ObtineImagine(int produsId, int imagineId, CancellationToken cancellationToken)
        {
            var result = await imagineProdusService.ObtineImagineAsync(produsId, imagineId, cancellationToken);

            if (!result.Success)
                return HandleError(result.ErrorType, result.Error);

            return Ok(result.Data);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<ImagineProdusDto>>
            AdaugaImagine(int produsId, IFormFile imagine, CancellationToken cancellationToken)
        {
            var result = await imagineProdusService.AdaugaImagineAsync(produsId, imagine, cancellationToken);

            if (!result.Success)
                return HandleError(result.ErrorType, result.Error);

            var imagineDto = result.Data!;

            return CreatedAtAction(nameof(ObtineImagine),
                new
                {
                    produsId,
                    imagineId = imagineDto.Id
                },
                imagineDto);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{imagineId:int}")]
        public async Task<IActionResult>
            StergeImagine(int produsId, int imagineId, CancellationToken cancellationToken)
        {
            var result = await imagineProdusService.StergeImagineAsync(produsId, imagineId, cancellationToken);

            if (!result.Success)
                return HandleError(result.ErrorType, result.Error);

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{imagineId:int}/principala")]
        public async Task<IActionResult>
            SeteazaImaginePrincipala( int produsId, int imagineId, CancellationToken cancellationToken)
        {
            var result = await imagineProdusService.SeteazaImaginePrincipalaAsync(produsId, imagineId, cancellationToken);

            if (!result.Success)
                return HandleError(result.ErrorType, result.Error);

            return NoContent();
        }
    }
}
