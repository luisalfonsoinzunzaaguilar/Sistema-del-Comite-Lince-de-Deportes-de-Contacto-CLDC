using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface ICarreraService
{
    Task<IEnumerable<Carrera>> GetAllAsync();
    Task<Carrera?> GetByIdAsync(long idCarrera);
    Task<Carrera> CreateAsync(CarreraRequest request);
    Task<Carrera?> UpdateAsync(long idCarrera, CarreraRequest request);
    Task<bool> DeleteAsync(long idCarrera);
}

public class CarreraService(ICarreraRepository repository) : ICarreraService
{
    public Task<IEnumerable<Carrera>> GetAllAsync() => repository.GetAllAsync();

    public Task<Carrera?> GetByIdAsync(long idCarrera) => repository.GetByIdAsync(idCarrera);

    public Task<Carrera> CreateAsync(CarreraRequest request) => repository.CreateAsync(request);

    public Task<Carrera?> UpdateAsync(long idCarrera, CarreraRequest request) => repository.UpdateAsync(idCarrera, request);

    public Task<bool> DeleteAsync(long idCarrera) => repository.DeleteAsync(idCarrera);
}
