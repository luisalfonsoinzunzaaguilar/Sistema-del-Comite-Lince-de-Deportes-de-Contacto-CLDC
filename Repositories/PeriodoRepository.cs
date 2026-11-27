using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IPeriodoRepository
{
    Task<IEnumerable<Periodo>> GetAllAsync();
    Task<Periodo?> GetByIdAsync(long idPeriodo);
    Task<Periodo> CreateAsync(PeriodoRequest request);
    Task<Periodo?> UpdateAsync(long idPeriodo, PeriodoRequest request);
    Task<bool> DeleteAsync(long idPeriodo);
}

public class PeriodoRepository(IDbConnectionFactory factory) : IPeriodoRepository
{
    private const string Columns = "id_periodo, created_at, fecha_inicio, fecha_fin, activo";

    public async Task<IEnumerable<Periodo>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Periodo>($"""SELECT {Columns} FROM "Periodo" ORDER BY id_periodo""");
    }

    public async Task<Periodo?> GetByIdAsync(long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Periodo>($"""SELECT {Columns} FROM "Periodo" WHERE id_periodo = @IdPeriodo""", new { IdPeriodo = idPeriodo });
    }

    public async Task<Periodo> CreateAsync(PeriodoRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Periodo>($"""INSERT INTO "Periodo" (fecha_inicio, fecha_fin, activo) VALUES (@FechaInicio, @FechaFin, @Activo) RETURNING {Columns}""", request);
    }

    public async Task<Periodo?> UpdateAsync(long idPeriodo, PeriodoRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdPeriodo", idPeriodo);
        return await conn.QuerySingleOrDefaultAsync<Periodo>($"""UPDATE "Periodo" SET fecha_inicio = @FechaInicio, fecha_fin = @FechaFin, activo = @Activo WHERE id_periodo = @IdPeriodo RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Periodo" WHERE id_periodo = @IdPeriodo""", new { IdPeriodo = idPeriodo });
        return rows > 0;
    }
}
