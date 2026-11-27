using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface ITallerPeriodoRepository
{
    Task<IEnumerable<TallerPeriodo>> GetAllAsync();
    Task<TallerPeriodo?> GetByIdAsync(long idPeriodo, long idTaller, long idInstructor);
    Task<TallerPeriodo> CreateAsync(TallerPeriodoCreateRequest request);
    Task<bool> DeleteAsync(long idPeriodo, long idTaller, long idInstructor);
}

public class TallerPeriodoRepository(IDbConnectionFactory factory) : ITallerPeriodoRepository
{
    private const string Columns = "id_periodo, id_taller, id_instructor, created_at";

    public async Task<IEnumerable<TallerPeriodo>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<TallerPeriodo>($"""SELECT {Columns} FROM "Taller_Periodo" ORDER BY id_periodo, id_taller, id_instructor""");
    }

    public async Task<TallerPeriodo?> GetByIdAsync(long idPeriodo, long idTaller, long idInstructor)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<TallerPeriodo>($"""SELECT {Columns} FROM "Taller_Periodo" WHERE id_periodo = @IdPeriodo AND id_taller = @IdTaller AND id_instructor = @IdInstructor""", new { IdPeriodo = idPeriodo, IdTaller = idTaller, IdInstructor = idInstructor });
    }

    public async Task<TallerPeriodo> CreateAsync(TallerPeriodoCreateRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<TallerPeriodo>($"""INSERT INTO "Taller_Periodo" (id_periodo, id_taller, id_instructor) VALUES (@IdPeriodo, @IdTaller, @IdInstructor) RETURNING {Columns}""", request);
    }

    public async Task<bool> DeleteAsync(long idPeriodo, long idTaller, long idInstructor)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Taller_Periodo" WHERE id_periodo = @IdPeriodo AND id_taller = @IdTaller AND id_instructor = @IdInstructor""", new { IdPeriodo = idPeriodo, IdTaller = idTaller, IdInstructor = idInstructor });
        return rows > 0;
    }
}
