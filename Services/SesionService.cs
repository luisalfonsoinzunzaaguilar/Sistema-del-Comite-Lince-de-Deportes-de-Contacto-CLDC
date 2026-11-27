using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface ISesionService
{
    Task<IEnumerable<Sesion>> GetAllAsync();
    Task<Sesion?> GetByIdAsync(long idSesion);
    Task<Sesion> CreateAsync(SesionRequest request);
    Task<Sesion?> UpdateAsync(long idSesion, SesionRequest request);
    Task<bool> DeleteAsync(long idSesion);
}

public class SesionService(ISesionRepository repository) : ISesionService
{
    public Task<IEnumerable<Sesion>> GetAllAsync() => repository.GetAllAsync();

    public Task<Sesion?> GetByIdAsync(long idSesion) => repository.GetByIdAsync(idSesion);

    public Task<Sesion> CreateAsync(SesionRequest request) => repository.CreateAsync(request);

    public Task<Sesion?> UpdateAsync(long idSesion, SesionRequest request) => repository.UpdateAsync(idSesion, request);

    public Task<bool> DeleteAsync(long idSesion) => repository.DeleteAsync(idSesion);
}
