using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IInstructorService
{
    Task<IEnumerable<Instructor>> GetAllAsync();
    Task<Instructor?> GetByIdAsync(long idInstructor);
    Task<IEnumerable<Instructor>> GetByTallerAsync(long idTaller);
    Task<Instructor> CreateAsync(InstructorRequest request);
    Task<Instructor?> UpdateAsync(long idInstructor, InstructorRequest request);
    Task<bool> DeleteAsync(long idInstructor);
}

public class InstructorService(IInstructorRepository repository) : IInstructorService
{
    public Task<IEnumerable<Instructor>> GetAllAsync()
        => repository.GetAllAsync();

    public Task<Instructor?> GetByIdAsync(long idInstructor)
        => repository.GetByIdAsync(idInstructor);

    public Task<IEnumerable<Instructor>> GetByTallerAsync(long idTaller)
        => repository.GetByTallerAsync(idTaller);

    public Task<Instructor> CreateAsync(InstructorRequest request)
        => repository.CreateAsync(request);

    public Task<Instructor?> UpdateAsync(long idInstructor, InstructorRequest request)
        => repository.UpdateAsync(idInstructor, request);

    public Task<bool> DeleteAsync(long idInstructor)
        => repository.DeleteAsync(idInstructor);
}