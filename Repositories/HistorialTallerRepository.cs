using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IHistorialTallerRepository
{
    Task<IEnumerable<HistorialTaller>> GetAllAsync();
    Task<HistorialTaller?> GetByIdAsync(long idTaller, long idPeriodo, long idEstudiante);
    Task<HistorialTaller> CreateAsync(HistorialTallerCreateRequest request);
    Task<HistorialTaller?> UpdateAsync(long idTaller, long idPeriodo, long idEstudiante, HistorialTallerUpdateRequest request);
    Task<bool> DeleteAsync(long idTaller, long idPeriodo, long idEstudiante);
}

public class HistorialTallerRepository(IDbConnectionFactory factory) : IHistorialTallerRepository
{
    private const string Columns = "created_at, horas_registradas, horas_emitidas, id_taller, id_periodo, id_estudiante";

    public async Task<IEnumerable<HistorialTaller>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<HistorialTaller>($"""SELECT {Columns} FROM "Historial_Taller" ORDER BY id_taller, id_periodo, id_estudiante""");
    }

    public async Task<HistorialTaller?> GetByIdAsync(long idTaller, long idPeriodo, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<HistorialTaller>($"""SELECT {Columns} FROM "Historial_Taller" WHERE id_taller = @IdTaller AND id_periodo = @IdPeriodo AND id_estudiante = @IdEstudiante""", new { IdTaller = idTaller, IdPeriodo = idPeriodo, IdEstudiante = idEstudiante });
    }

    public async Task<HistorialTaller> CreateAsync(HistorialTallerCreateRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<HistorialTaller>($"""INSERT INTO "Historial_Taller" (horas_registradas, horas_emitidas, id_taller, id_periodo, id_estudiante) VALUES (@HorasRegistradas, @HorasEmitidas, @IdTaller, @IdPeriodo, @IdEstudiante) RETURNING {Columns}""", request);
    }

    public async Task<HistorialTaller?> UpdateAsync(long idTaller, long idPeriodo, long idEstudiante, HistorialTallerUpdateRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdTaller", idTaller);
        p.Add("IdPeriodo", idPeriodo);
        p.Add("IdEstudiante", idEstudiante);
        return await conn.QuerySingleOrDefaultAsync<HistorialTaller>($"""UPDATE "Historial_Taller" SET horas_registradas = @HorasRegistradas, horas_emitidas = @HorasEmitidas WHERE id_taller = @IdTaller AND id_periodo = @IdPeriodo AND id_estudiante = @IdEstudiante RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idTaller, long idPeriodo, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Historial_Taller" WHERE id_taller = @IdTaller AND id_periodo = @IdPeriodo AND id_estudiante = @IdEstudiante""", new { IdTaller = idTaller, IdPeriodo = idPeriodo, IdEstudiante = idEstudiante });
        return rows > 0;
    }
}
