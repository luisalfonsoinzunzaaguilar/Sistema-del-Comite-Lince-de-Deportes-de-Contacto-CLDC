using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IAsistenciaService
{
    Task<IEnumerable<Asistencia>> GetAllAsync();
    Task<Asistencia?> GetByIdAsync(long idSesion, long idEstudiante);
    Task<Asistencia> CreateAsync(AsistenciaCreateRequest request);
    Task<bool> DeleteAsync(long idSesion, long idEstudiante);
}

public class AsistenciaService(IAsistenciaRepository repository) : IAsistenciaService
{
    public Task<IEnumerable<Asistencia>> GetAllAsync() => repository.GetAllAsync();

    public Task<Asistencia?> GetByIdAsync(long idSesion, long idEstudiante) => repository.GetByIdAsync(idSesion, idEstudiante);

    public Task<Asistencia> CreateAsync(AsistenciaCreateRequest request) => repository.CreateAsync(request);

    public Task<bool> DeleteAsync(long idSesion, long idEstudiante) => repository.DeleteAsync(idSesion, idEstudiante);
}
