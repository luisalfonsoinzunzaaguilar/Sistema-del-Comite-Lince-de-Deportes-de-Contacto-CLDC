using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface ICarreraRepository
{
    Task<IEnumerable<Carrera>> GetAllAsync();
    Task<Carrera?> GetByIdAsync(long idCarrera);
    Task<Carrera> CreateAsync(CarreraRequest request);
    Task<Carrera?> UpdateAsync(long idCarrera, CarreraRequest request);
    Task<bool> DeleteAsync(long idCarrera);
}

public class CarreraRepository(IDbConnectionFactory factory) : ICarreraRepository
{
    private const string Columns = "id_carrera, created_at, nombre, activo";

    public async Task<IEnumerable<Carrera>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<Carrera>($"""SELECT {Columns} FROM "Carrera" ORDER BY id_carrera""");
    }

    public async Task<Carrera?> GetByIdAsync(long idCarrera)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Carrera>($"""SELECT {Columns} FROM "Carrera" WHERE id_carrera = @IdCarrera""", new { IdCarrera = idCarrera });
    }

    public async Task<Carrera> CreateAsync(CarreraRequest request)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<Carrera>($"""INSERT INTO "Carrera" (nombre, activo) VALUES (@Nombre, @Activo) RETURNING {Columns}""", request);
    }

    public async Task<Carrera?> UpdateAsync(long idCarrera, CarreraRequest request)
    {
        using var conn = factory.CreateConnection();
        var p = new DynamicParameters(request);
        p.Add("IdCarrera", idCarrera);
        return await conn.QuerySingleOrDefaultAsync<Carrera>($"""UPDATE "Carrera" SET nombre = @Nombre, activo = @Activo WHERE id_carrera = @IdCarrera RETURNING {Columns}""", p);
    }

    public async Task<bool> DeleteAsync(long idCarrera)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync($"""DELETE FROM "Carrera" WHERE id_carrera = @IdCarrera""", new { IdCarrera = idCarrera });
        return rows > 0;
    }
}
