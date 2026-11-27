using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IHistorialTallerService
{
    Task<IEnumerable<HistorialTaller>> GetAllAsync();
    Task<HistorialTaller?> GetByIdAsync(long idTaller, long idPeriodo, long idEstudiante);
    Task<HistorialTaller> CreateAsync(HistorialTallerCreateRequest request);
    Task<HistorialTaller?> UpdateAsync(long idTaller, long idPeriodo, long idEstudiante, HistorialTallerUpdateRequest request);
    Task<bool> DeleteAsync(long idTaller, long idPeriodo, long idEstudiante);
}

public class HistorialTallerService(IHistorialTallerRepository repository) : IHistorialTallerService
{
    public Task<IEnumerable<HistorialTaller>> GetAllAsync() => repository.GetAllAsync();

    public Task<HistorialTaller?> GetByIdAsync(long idTaller, long idPeriodo, long idEstudiante) => repository.GetByIdAsync(idTaller, idPeriodo, idEstudiante);

    public Task<HistorialTaller> CreateAsync(HistorialTallerCreateRequest request) => repository.CreateAsync(request);

    public Task<HistorialTaller?> UpdateAsync(long idTaller, long idPeriodo, long idEstudiante, HistorialTallerUpdateRequest request) => repository.UpdateAsync(idTaller, idPeriodo, idEstudiante, request);

    public Task<bool> DeleteAsync(long idTaller, long idPeriodo, long idEstudiante) => repository.DeleteAsync(idTaller, idPeriodo, idEstudiante);
}
