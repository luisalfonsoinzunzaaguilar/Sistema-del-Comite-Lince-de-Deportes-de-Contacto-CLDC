using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IHorarioTallerService
{
    Task<IEnumerable<HorarioTaller>> GetAllAsync();
    Task<HorarioTaller?> GetByIdAsync(long idHorarioTaller);
    Task<IEnumerable<HorarioTaller>> GetByTallerAsync(long idTaller);
    Task<HorarioTaller> CreateAsync(HorarioTallerRequest request);
    Task<HorarioTaller?> UpdateAsync(long idHorarioTaller, HorarioTallerRequest request);
    Task<bool> DeleteAsync(long idHorarioTaller);
}

public class HorarioTallerService(IHorarioTallerRepository repository) : IHorarioTallerService
{
    public Task<IEnumerable<HorarioTaller>> GetAllAsync()
        => repository.GetAllAsync();

    public Task<HorarioTaller?> GetByIdAsync(long idHorarioTaller)
        => repository.GetByIdAsync(idHorarioTaller);

    public Task<IEnumerable<HorarioTaller>> GetByTallerAsync(long idTaller)
        => repository.GetByTallerAsync(idTaller);

    public Task<HorarioTaller> CreateAsync(HorarioTallerRequest request)
        => repository.CreateAsync(request);

    public Task<HorarioTaller?> UpdateAsync(long idHorarioTaller, HorarioTallerRequest request)
        => repository.UpdateAsync(idHorarioTaller, request);

    public Task<bool> DeleteAsync(long idHorarioTaller)
        => repository.DeleteAsync(idHorarioTaller);
}