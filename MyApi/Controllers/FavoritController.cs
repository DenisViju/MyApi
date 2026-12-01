using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MyApi.DTOs.Favorit;
using MyApi.Enums;
using MyApi.Services.Interfaces;

namespace MyApi.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class FavoritController : BaseController
    {
        private readonly IFavoritService service;

        public FavoritController(IFavoritService service)
        {
            this.service = service;
        }

        [HttpGet]
        public async Task<ActionResult<List<FavoritDto>>> ObtineFavorite(CancellationToken cancellationToken)
        {
            var userId = ObtineUserId();
            if (userId == -1)
            {
                return HandleError(ResultErrorType.Unauthorized, "Nu esti autentificat");
            }

            var result = await service.ObtineFavoriteleUseruluiAsync(userId, cancellationToken);

            if (!result.Success)
            {
                return HandleError(result.ErrorType, result.Error);
            }

            return Ok(result.Data);

        }

        [HttpPost]
        public async Task<ActionResult<FavoritDto>> AdaugaFavorit
            ([FromBody] FavoritCreateDto favoritCreateDto, CancellationToken cancellationToken)
        {
            var userId = ObtineUserId();
            if (userId == -1)
            {
                return HandleError(ResultErrorType.Unauthorized, "Nu esti autentificat");
            }

            var result = await service.AdaugaFavoritAsync(favoritCreateDto, userId, cancellationToken);

            if (!result.Success)
            {
                return HandleError(result.ErrorType, result.Error);
            }

            return StatusCode(StatusCodes.Status201Created, result.Data);

        }

        [HttpDelete("{produsId}")]
        public async Task<IActionResult> StergeFavorit(int produsId, CancellationToken cancellationToken)
        {
            var userId = ObtineUserId();
            if (userId == -1)
            {
                return HandleError(ResultErrorType.Unauthorized, "Nu esti autentificat");
            }

            var result = await service.StergeFavoritAsync(produsId, userId, cancellationToken);

            if (!result.Success)
            {
                return HandleError(result.ErrorType, result.Error);
            }

            return NoContent();

        }
    }
}
