using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IEstudianteService
{
    Task<IEnumerable<Estudiante>> GetAllAsync();
    Task<Estudiante?> GetByIdAsync(long idEstudiante);
    Task<Estudiante> CreateAsync(EstudianteRequest request);
    Task<Estudiante?> UpdateAsync(long idEstudiante, EstudianteRequest request);
    Task<bool> DeleteAsync(long idEstudiante);
}

public class EstudianteService(IEstudianteRepository repository) : IEstudianteService
{
    public Task<IEnumerable<Estudiante>> GetAllAsync() => repository.GetAllAsync();

    public Task<Estudiante?> GetByIdAsync(long idEstudiante) => repository.GetByIdAsync(idEstudiante);

    public Task<Estudiante> CreateAsync(EstudianteRequest request) => repository.CreateAsync(request);

    public Task<Estudiante?> UpdateAsync(long idEstudiante, EstudianteRequest request) => repository.UpdateAsync(idEstudiante, request);

    public Task<bool> DeleteAsync(long idEstudiante) => repository.DeleteAsync(idEstudiante);
}
