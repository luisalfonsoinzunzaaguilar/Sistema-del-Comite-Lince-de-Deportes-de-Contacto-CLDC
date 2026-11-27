using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IInscripcionService
{
    Task<IEnumerable<Inscripcion>> GetAllAsync();
    Task<Inscripcion?> GetByIdAsync(long idInscripcion);
    Task<Inscripcion> CreateAsync(InscripcionRequest request);
    Task<Inscripcion?> UpdateAsync(long idInscripcion, InscripcionRequest request);
    Task<bool> DeleteAsync(long idInscripcion);
}

public class InscripcionService(IInscripcionRepository repository) : IInscripcionService
{
    public Task<IEnumerable<Inscripcion>> GetAllAsync() => repository.GetAllAsync();

    public Task<Inscripcion?> GetByIdAsync(long idInscripcion) => repository.GetByIdAsync(idInscripcion);

    public Task<Inscripcion> CreateAsync(InscripcionRequest request) => repository.CreateAsync(request);

    public Task<Inscripcion?> UpdateAsync(long idInscripcion, InscripcionRequest request) => repository.UpdateAsync(idInscripcion, request);

    public Task<bool> DeleteAsync(long idInscripcion) => repository.DeleteAsync(idInscripcion);
}
