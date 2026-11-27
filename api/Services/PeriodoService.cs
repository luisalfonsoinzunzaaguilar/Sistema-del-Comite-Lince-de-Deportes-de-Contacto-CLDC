using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IPeriodoService
{
    Task<IEnumerable<Periodo>> GetAllAsync();
    Task<Periodo?> GetByIdAsync(long idPeriodo);
    Task<Periodo> CreateAsync(PeriodoRequest request);
    Task<Periodo?> UpdateAsync(long idPeriodo, PeriodoRequest request);
    Task<bool> DeleteAsync(long idPeriodo);
}

public class PeriodoService(IPeriodoRepository repository) : IPeriodoService
{
    public Task<IEnumerable<Periodo>> GetAllAsync() => repository.GetAllAsync();

    public Task<Periodo?> GetByIdAsync(long idPeriodo) => repository.GetByIdAsync(idPeriodo);

    public Task<Periodo> CreateAsync(PeriodoRequest request) => repository.CreateAsync(request);

    public Task<Periodo?> UpdateAsync(long idPeriodo, PeriodoRequest request) => repository.UpdateAsync(idPeriodo, request);

    public Task<bool> DeleteAsync(long idPeriodo) => repository.DeleteAsync(idPeriodo);
}
