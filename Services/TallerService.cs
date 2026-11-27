using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface ITallerService
{
    Task<IEnumerable<Taller>> GetAllAsync();
    Task<Taller?> GetByIdAsync(long idTaller);
    Task<Taller> CreateAsync(TallerRequest request);
    Task<Taller?> UpdateAsync(long idTaller, TallerRequest request);
    Task<bool> DeleteAsync(long idTaller);
}

public class TallerService(ITallerRepository repository) : ITallerService
{
    public Task<IEnumerable<Taller>> GetAllAsync() => repository.GetAllAsync();

    public Task<Taller?> GetByIdAsync(long idTaller) => repository.GetByIdAsync(idTaller);

    public Task<Taller> CreateAsync(TallerRequest request) => repository.CreateAsync(request);

    public Task<Taller?> UpdateAsync(long idTaller, TallerRequest request) => repository.UpdateAsync(idTaller, request);

    public Task<bool> DeleteAsync(long idTaller) => repository.DeleteAsync(idTaller);
}
