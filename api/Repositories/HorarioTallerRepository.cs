using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;

namespace ComiteLince.Api.Repositories;

public interface IHorarioTallerRepository
{
    Task<IEnumerable<HorarioTaller>> GetAllAsync();
    Task<HorarioTaller?> GetByIdAsync(long idHorarioTaller);
    Task<IEnumerable<HorarioTaller>> GetByTallerAsync(long idTaller);
    Task<HorarioTaller> CreateAsync(HorarioTallerRequest request);
    Task<HorarioTaller?> UpdateAsync(long idHorarioTaller, HorarioTallerRequest request);
    Task<bool> DeleteAsync(long idHorarioTaller);
}

public class HorarioTallerRepository(IDbConnectionFactory factory) : IHorarioTallerRepository
{
    private const string Columns = "id_horario_taller, created_at, id_taller, hora_inicio, hora_fin, dia_semana::text AS dia_semana";

    public async Task<IEnumerable<HorarioTaller>> GetAllAsync()
    {
        using var conn = factory.CreateConnection();

        return await conn.QueryAsync<HorarioTaller>(
            $"""SELECT {Columns} FROM "Horario_Taller" ORDER BY id_horario_taller""");
    }

    public async Task<HorarioTaller?> GetByIdAsync(long idHorarioTaller)
    {
        using var conn = factory.CreateConnection();

        return await conn.QuerySingleOrDefaultAsync<HorarioTaller>(
            $"""SELECT {Columns} FROM "Horario_Taller" WHERE id_horario_taller = @IdHorarioTaller""",
            new { IdHorarioTaller = idHorarioTaller });
    }

    public async Task<IEnumerable<HorarioTaller>> GetByTallerAsync(long idTaller)
    {
        using var conn = factory.CreateConnection();

        return await conn.QueryAsync<HorarioTaller>(
            $"""
            SELECT {Columns}
            FROM "Horario_Taller"
            WHERE id_taller = @IdTaller
            ORDER BY dia_semana, hora_inicio
            """,
            new { IdTaller = idTaller });
    }

    public async Task<HorarioTaller> CreateAsync(HorarioTallerRequest request)
    {
        using var conn = factory.CreateConnection();

        return await conn.QuerySingleAsync<HorarioTaller>(
            $"""INSERT INTO "Horario_Taller" (id_taller, hora_inicio, hora_fin, dia_semana) VALUES (@IdTaller, @HoraInicio, @HoraFin, @DiaSemana::dia_semana) RETURNING {Columns}""",
            request);
    }

    public async Task<HorarioTaller?> UpdateAsync(long idHorarioTaller, HorarioTallerRequest request)
    {
        using var conn = factory.CreateConnection();

        var p = new DynamicParameters(request);
        p.Add("IdHorarioTaller", idHorarioTaller);

        return await conn.QuerySingleOrDefaultAsync<HorarioTaller>(
            $"""UPDATE "Horario_Taller" SET id_taller = @IdTaller, hora_inicio = @HoraInicio, hora_fin = @HoraFin, dia_semana = @DiaSemana::dia_semana WHERE id_horario_taller = @IdHorarioTaller RETURNING {Columns}""",
            p);
    }

    public async Task<bool> DeleteAsync(long idHorarioTaller)
    {
        using var conn = factory.CreateConnection();

        var rows = await conn.ExecuteAsync(
            """DELETE FROM "Horario_Taller" WHERE id_horario_taller = @IdHorarioTaller""",
            new { IdHorarioTaller = idHorarioTaller });

        return rows > 0;
    }
}