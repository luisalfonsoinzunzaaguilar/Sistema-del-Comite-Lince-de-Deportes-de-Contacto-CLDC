using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface ITallerPeriodoService
{
    Task<IEnumerable<TallerPeriodo>> GetAllAsync();
    Task<TallerPeriodo?> GetByIdAsync(long idPeriodo, long idTaller, long idInstructor);
    Task<TallerPeriodo> CreateAsync(TallerPeriodoCreateRequest request);
    Task<bool> DeleteAsync(long idPeriodo, long idTaller, long idInstructor);
}

public class TallerPeriodoService(ITallerPeriodoRepository repository) : ITallerPeriodoService
{
    public Task<IEnumerable<TallerPeriodo>> GetAllAsync() => repository.GetAllAsync();

    public Task<TallerPeriodo?> GetByIdAsync(long idPeriodo, long idTaller, long idInstructor) => repository.GetByIdAsync(idPeriodo, idTaller, idInstructor);

    public Task<TallerPeriodo> CreateAsync(TallerPeriodoCreateRequest request) => repository.CreateAsync(request);

    public Task<bool> DeleteAsync(long idPeriodo, long idTaller, long idInstructor) => repository.DeleteAsync(idPeriodo, idTaller, idInstructor);
}
