using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface ISesionRepository
{
    Task<IEnumerable<Sesion>> GetAllAsync();
    Task<Sesion?> GetByIdAsync(long idSesion);
    Task<Sesion> CreateAsync(SesionRequest request);
    Task<Sesion?> UpdateAsync(long idSesion, SesionRequest request);
    Task<bool> DeleteAsync(long idSesion);
}

public class SesionRepository(IDbConnectionFactory factory) : ISesionRepository
{
    private const string Columns = "id_sesion, created_at, id_taller, id_periodo, id_instructor, id_horario_taller, fecha, hora_inicio, hora_fin";

    public async Task<IEnumerable<Sesion>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Sesion>($"""SELECT {Columns} FROM "Sesion" ORDER BY id_sesion""");
    }

    public async Task<Sesion?> GetByIdAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Sesion>($"""SELECT {Columns} FROM "Sesion" WHERE id_sesion = @IdSesion""", new { IdSesion = idSesion });
    }

    public async Task<Sesion> CreateAsync(SesionRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Sesion>($"""INSERT INTO "Sesion" (id_taller, id_periodo, id_instructor, id_horario_taller, fecha, hora_inicio, hora_fin) VALUES (@IdTaller, @IdPeriodo, @IdInstructor, @IdHorarioTaller, @Fecha, @HoraInicio, @HoraFin) RETURNING {Columns}""", request);
    }

    public async Task<Sesion?> UpdateAsync(long idSesion, SesionRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdSesion", idSesion);
        return await conn.QuerySingleOrDefaultAsync<Sesion>($"""UPDATE "Sesion" SET id_taller = @IdTaller, id_periodo = @IdPeriodo, id_instructor = @IdInstructor, id_horario_taller = @IdHorarioTaller, fecha = @Fecha, hora_inicio = @HoraInicio, hora_fin = @HoraFin WHERE id_sesion = @IdSesion RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Sesion" WHERE id_sesion = @IdSesion""", new { IdSesion = idSesion });
        return rows > 0;
    }
}
