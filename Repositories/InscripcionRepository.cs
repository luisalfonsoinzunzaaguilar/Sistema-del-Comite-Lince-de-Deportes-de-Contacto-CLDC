using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IInscripcionRepository
{
    Task<IEnumerable<Inscripcion>> GetAllAsync();
    Task<Inscripcion?> GetByIdAsync(long idInscripcion);
    Task<Inscripcion> CreateAsync(InscripcionRequest request);
    Task<Inscripcion?> UpdateAsync(long idInscripcion, InscripcionRequest request);
    Task<bool> DeleteAsync(long idInscripcion);
}

public class InscripcionRepository(IDbConnectionFactory factory) : IInscripcionRepository
{
    private const string Columns = "id_inscripcion, id_taller, created_at, fecha_inicio, fecha_fin, id_estudiante";

    public async Task<IEnumerable<Inscripcion>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Inscripcion>($"""SELECT {Columns} FROM "Inscripcion" ORDER BY id_inscripcion""");
    }

    public async Task<Inscripcion?> GetByIdAsync(long idInscripcion)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Inscripcion>($"""SELECT {Columns} FROM "Inscripcion" WHERE id_inscripcion = @IdInscripcion""", new { IdInscripcion = idInscripcion });
    }

    public async Task<Inscripcion> CreateAsync(InscripcionRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Inscripcion>($"""INSERT INTO "Inscripcion" (id_taller, fecha_inicio, fecha_fin, id_estudiante) VALUES (@IdTaller, @FechaInicio, @FechaFin, @IdEstudiante) RETURNING {Columns}""", request);
    }

    public async Task<Inscripcion?> UpdateAsync(long idInscripcion, InscripcionRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdInscripcion", idInscripcion);
        return await conn.QuerySingleOrDefaultAsync<Inscripcion>($"""UPDATE "Inscripcion" SET id_taller = @IdTaller, fecha_inicio = @FechaInicio, fecha_fin = @FechaFin, id_estudiante = @IdEstudiante WHERE id_inscripcion = @IdInscripcion RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idInscripcion)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Inscripcion" WHERE id_inscripcion = @IdInscripcion""", new { IdInscripcion = idInscripcion });
        return rows > 0;
    }
}
