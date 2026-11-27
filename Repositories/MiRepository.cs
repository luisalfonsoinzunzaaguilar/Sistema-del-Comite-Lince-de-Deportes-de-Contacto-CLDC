using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;

namespace ComiteLince.Api.Repositories;

public interface IMiRepository
{
    Task<MiEstudianteDto?> GetEstudianteAsync(long idEstudiante);
    Task<IEnumerable<MiTallerDto>> GetTalleresVigentesAsync(long idEstudiante);
    Task<MiHorasDto> GetHorasSemestreAsync(long idEstudiante);
    Task<MiHorasDto> GetHorasHistoricoAsync(long idEstudiante);
    Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante);
}

/// <summary>
/// Consultas de "lo mío" para el estudiante autenticado. Siempre filtran por el id del token.
/// Periodo actual = el Periodo con activo = true y fecha_inicio más reciente.
/// "Hoy" se calcula en America/Mazatlan (Culiacán) para que una sesión de la tarde no cuente como falta al pasar medianoche UTC.
/// </summary>
public class MiRepository(IDbConnectionFactory factory) : IMiRepository
{
    private const string PeriodoActual = """(SELECT id_periodo FROM "Periodo" WHERE activo = TRUE ORDER BY fecha_inicio DESC LIMIT 1)""";
    private const string Hoy = "(now() AT TIME ZONE 'America/Mazatlan')::date";

    public async Task<MiEstudianteDto?> GetEstudianteAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<MiEstudianteDto>(
            """SELECT nombre, matricula, semestre::text AS semestre FROM "Estudiante" WHERE id_estudiante = @IdEstudiante""",
            new { IdEstudiante = idEstudiante });
    }

    public async Task<IEnumerable<MiTallerDto>> GetTalleresVigentesAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            SELECT t.id_taller,
                   t.nombre,
                   (SELECT string_agg(i.nombre, ', ' ORDER BY i.nombre)
                      FROM "Taller_Periodo" tp
                      JOIN "Instructor" i ON i.id_instructor = tp.id_instructor
                     WHERE tp.id_taller = t.id_taller
                       AND tp.id_periodo = {PeriodoActual}) AS instructor,
                   n.fecha_inicio AS fecha_inscripcion
            FROM "Inscripcion" n
            JOIN "Taller" t ON t.id_taller = n.id_taller
            WHERE n.id_estudiante = @IdEstudiante
              AND (n.fecha_fin IS NULL OR n.fecha_fin >= {Hoy})
            ORDER BY n.fecha_inicio DESC
            """;
        return await conn.QueryAsync<MiTallerDto>(sql, new { IdEstudiante = idEstudiante });
    }

    public async Task<MiHorasDto> GetHorasSemestreAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            SELECT COALESCE(SUM(horas_emitidas), 0)::int    AS emitidas,
                   COALESCE(SUM(horas_registradas), 0)::int AS registradas
            FROM "Historial_Taller"
            WHERE id_estudiante = @IdEstudiante
              AND id_periodo = {PeriodoActual}
            """;
        return await conn.QuerySingleAsync<MiHorasDto>(sql, new { IdEstudiante = idEstudiante });
    }

    public async Task<MiHorasDto> GetHorasHistoricoAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleAsync<MiHorasDto>(
            """
            SELECT COALESCE(SUM(horas_emitidas), 0)::int    AS emitidas,
                   COALESCE(SUM(horas_registradas), 0)::int AS registradas
            FROM "Historial_Taller"
            WHERE id_estudiante = @IdEstudiante
            """,
            new { IdEstudiante = idEstudiante });
    }

    public async Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        // Solo sesiones del periodo actual, de los talleres donde estuvo inscrito y desde su fecha de inscripción.
        var sql = $"""
            SELECT s.id_sesion,
                   s.id_taller,
                   t.nombre AS taller,
                   s.fecha,
                   COALESCE(s.hora_inicio, h.hora_inicio) AS hora_inicio,
                   COALESCE(s.hora_fin, h.hora_fin)       AS hora_fin,
                   CASE
                       WHEN a.id_sesion IS NOT NULL THEN TRUE
                       WHEN s.fecha >= {Hoy} THEN NULL
                       ELSE FALSE
                   END AS asistio
            FROM "Sesion" s
            JOIN "Taller" t ON t.id_taller = s.id_taller
            JOIN "Inscripcion" n ON n.id_taller = s.id_taller
                                AND n.id_estudiante = @IdEstudiante
                                AND s.fecha >= n.fecha_inicio
                                AND (n.fecha_fin IS NULL OR s.fecha <= n.fecha_fin)
            LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
            LEFT JOIN "Asistencia" a ON a.id_sesion = s.id_sesion AND a.id_estudiante = @IdEstudiante
            WHERE s.id_periodo = {PeriodoActual}
            ORDER BY s.fecha, COALESCE(s.hora_inicio, h.hora_inicio)
            """;
        return await conn.QueryAsync<MiSesionDto>(sql, new { IdEstudiante = idEstudiante });
    }
}
