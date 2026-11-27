using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IInstructorRepository
{
    Task<IEnumerable<Instructor>> GetAllAsync();
    Task<Instructor?> GetByIdAsync(long idInstructor);
    Task<Instructor> CreateAsync(InstructorRequest request);
    Task<Instructor?> UpdateAsync(long idInstructor, InstructorRequest request);
    Task<bool> DeleteAsync(long idInstructor);
}

public class InstructorRepository(IDbConnectionFactory factory) : IInstructorRepository
{
    private const string Columns = "id_instructor, numero, created_at, nombre, activo";

    public async Task<IEnumerable<Instructor>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Instructor>($"""SELECT {Columns} FROM "Instructor" ORDER BY id_instructor""");
    }

    public async Task<Instructor?> GetByIdAsync(long idInstructor)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Instructor>($"""SELECT {Columns} FROM "Instructor" WHERE id_instructor = @IdInstructor""", new { IdInstructor = idInstructor });
    }

    public async Task<Instructor> CreateAsync(InstructorRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Instructor>($"""INSERT INTO "Instructor" (numero, nombre, activo) VALUES (@Numero, @Nombre, @Activo) RETURNING {Columns}""", request);
    }

    public async Task<Instructor?> UpdateAsync(long idInstructor, InstructorRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdInstructor", idInstructor);
        return await conn.QuerySingleOrDefaultAsync<Instructor>($"""UPDATE "Instructor" SET numero = @Numero, nombre = @Nombre, activo = @Activo WHERE id_instructor = @IdInstructor RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idInstructor)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Instructor" WHERE id_instructor = @IdInstructor""", new { IdInstructor = idInstructor });
        return rows > 0;
    }
}
