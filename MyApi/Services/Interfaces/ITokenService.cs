using MyApi.Models;


namespace MyApi.Services.Interfaces
{
    public interface ITokenService
    {
        string GenereazaJWT(User user);
        string GenereazaRefreshToken();
    }
}
