using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface ITallerRepository
{
    Task<IEnumerable<Taller>> GetAllAsync();
    Task<Taller?> GetByIdAsync(long idTaller);
    Task<Taller> CreateAsync(TallerRequest request);
    Task<Taller?> UpdateAsync(long idTaller, TallerRequest request);
    Task<bool> DeleteAsync(long idTaller);
}

public class TallerRepository(IDbConnectionFactory factory) : ITallerRepository
{
    private const string Columns = "id_taller, created_at, nombre, activo";

    public async Task<IEnumerable<Taller>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Taller>($"""SELECT {Columns} FROM "Taller" ORDER BY id_taller""");
    }

    public async Task<Taller?> GetByIdAsync(long idTaller)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Taller>($"""SELECT {Columns} FROM "Taller" WHERE id_taller = @IdTaller""", new { IdTaller = idTaller });
    }

    public async Task<Taller> CreateAsync(TallerRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Taller>($"""INSERT INTO "Taller" (nombre, activo) VALUES (@Nombre, @Activo) RETURNING {Columns}""", request);
    }

    public async Task<Taller?> UpdateAsync(long idTaller, TallerRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdTaller", idTaller);
        return await conn.QuerySingleOrDefaultAsync<Taller>($"""UPDATE "Taller" SET nombre = @Nombre, activo = @Activo WHERE id_taller = @IdTaller RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idTaller)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Taller" WHERE id_taller = @IdTaller""", new { IdTaller = idTaller });
        return rows > 0;
    }
}
