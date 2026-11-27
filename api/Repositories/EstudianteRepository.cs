using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IEstudianteRepository
{
    Task<IEnumerable<Estudiante>> GetAllAsync();
    Task<Estudiante?> GetByIdAsync(long idEstudiante);
    Task<Estudiante> CreateAsync(EstudianteRequest request);
    Task<Estudiante?> UpdateAsync(long idEstudiante, EstudianteRequest request);
    Task<bool> DeleteAsync(long idEstudiante);
}

public class EstudianteRepository(IDbConnectionFactory factory) : IEstudianteRepository
{
    private const string Columns = "created_at, nombre, matricula, id_estudiante, id_carrera, semestre::text AS semestre";

    public async Task<IEnumerable<Estudiante>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Estudiante>($"""SELECT {Columns} FROM "Estudiante" ORDER BY id_estudiante""");
    }

    public async Task<Estudiante?> GetByIdAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Estudiante>($"""SELECT {Columns} FROM "Estudiante" WHERE id_estudiante = @IdEstudiante""", new { IdEstudiante = idEstudiante });
    }

    public async Task<Estudiante> CreateAsync(EstudianteRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Estudiante>($"""INSERT INTO "Estudiante" (nombre, matricula, id_carrera, semestre) VALUES (@Nombre, @Matricula, @IdCarrera, @Semestre::semestre) RETURNING {Columns}""", request);
    }

    public async Task<Estudiante?> UpdateAsync(long idEstudiante, EstudianteRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdEstudiante", idEstudiante);
        return await conn.QuerySingleOrDefaultAsync<Estudiante>($"""UPDATE "Estudiante" SET nombre = @Nombre, matricula = @Matricula, id_carrera = @IdCarrera, semestre = @Semestre::semestre WHERE id_estudiante = @IdEstudiante RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Estudiante" WHERE id_estudiante = @IdEstudiante""", new { IdEstudiante = idEstudiante });
        return rows > 0;
    }
}
