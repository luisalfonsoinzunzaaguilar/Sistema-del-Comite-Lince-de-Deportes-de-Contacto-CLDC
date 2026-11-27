using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IAsistenciaRepository
{
    Task<IEnumerable<Asistencia>> GetAllAsync();
    Task<Asistencia?> GetByIdAsync(long idSesion, long idEstudiante);
    Task<Asistencia> CreateAsync(AsistenciaCreateRequest request);
    Task<bool> DeleteAsync(long idSesion, long idEstudiante);
}

public class AsistenciaRepository(IDbConnectionFactory factory) : IAsistenciaRepository
{
    private const string Columns = "created_at, id_sesion, id_estudiante";

    public async Task<IEnumerable<Asistencia>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Asistencia>($"""SELECT {Columns} FROM "Asistencia" ORDER BY id_sesion, id_estudiante""");
    }

    public async Task<Asistencia?> GetByIdAsync(long idSesion, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Asistencia>($"""SELECT {Columns} FROM "Asistencia" WHERE id_sesion = @IdSesion AND id_estudiante = @IdEstudiante""", new { IdSesion = idSesion, IdEstudiante = idEstudiante });
    }

    public async Task<Asistencia> CreateAsync(AsistenciaCreateRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Asistencia>($"""INSERT INTO "Asistencia" (id_sesion, id_estudiante) VALUES (@IdSesion, @IdEstudiante) RETURNING {Columns}""", request);
    }

    public async Task<bool> DeleteAsync(long idSesion, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Asistencia" WHERE id_sesion = @IdSesion AND id_estudiante = @IdEstudiante""", new { IdSesion = idSesion, IdEstudiante = idEstudiante });
        return rows > 0;
    }
}
