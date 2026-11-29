using MyApi.DTOs.Produs;
using MyApi.Models;

namespace MyApi.Mappers
{
    public class ImagineProdusMapper
    {
        public static ImagineProdusDto ToDto(ImagineProdus imagineProdus)
        {
            return new ImagineProdusDto
            {
                
                Id = imagineProdus.Id,
                ImagineUrl = imagineProdus.ImagineUrl,
                EstePrincipala = imagineProdus.EstePrincipala
                   
            };
        }

    }
}
