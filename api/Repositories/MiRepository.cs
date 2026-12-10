using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;

namespace ComiteLince.Api.Repositories;

public interface IMiRepository
{
    Task<MiEstudianteDto?> GetEstudianteAsync(long idEstudiante);
    Task<IEnumerable<MiTallerDto>> GetTalleresVigentesAsync(long idEstudiante);
    Task<MiHorasDto> GetHorasAsync(long idEstudiante, long? idTaller, bool soloSemestre);
    Task<DateOnly?> GetFechaInscripcionAsync(long idEstudiante, long? idTaller);
    Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante, long? idTaller);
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
            """
            SELECT e.nombre,
                   e.matricula,
                   e.semestre::text AS semestre,
                   c.nombre AS carrera,
                   (SELECT MIN(n.fecha_inicio) FROM "Inscripcion" n WHERE n.id_estudiante = e.id_estudiante) AS fecha_inscripcion
            FROM "Estudiante" e
            JOIN "Carrera" c ON c.id_carrera = e.id_carrera
            WHERE e.id_estudiante = @IdEstudiante
            """,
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
                   (SELECT MIN(i2.fecha_inicio)
                      FROM "Inscripcion" i2
                     WHERE i2.id_estudiante = n.id_estudiante
                       AND i2.id_taller = n.id_taller) AS fecha_inscripcion
            FROM "Inscripcion" n
            JOIN "Taller" t ON t.id_taller = n.id_taller
            WHERE n.id_estudiante = @IdEstudiante
              AND (n.fecha_fin IS NULL OR n.fecha_fin >= {Hoy})
            ORDER BY fecha_inscripcion DESC
            """;
        return await conn.QueryAsync<MiTallerDto>(sql, new { IdEstudiante = idEstudiante });
    }

    /// <summary>
    /// Horas del estudiante, solo del taller indicado (o de todos si idTaller es null).
    /// Acumuladas = suma de la duración de las sesiones asistidas − horas emitidas (solo las emitidas: las registradas
    /// ya están dentro de las emitidas y restarlas duplicaría el descuento). Pendientes de registrar = emitidas − registradas.
    /// soloSemestre limita todo al periodo actual; si es false cuenta todos los periodos (histórico).
    /// </summary>
    public async Task<MiHorasDto> GetHorasAsync(long idEstudiante, long? idTaller, bool soloSemestre)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            WITH dur AS (
                SELECT SUM(EXTRACT(EPOCH FROM (COALESCE(s.hora_fin, h.hora_fin) - COALESCE(s.hora_inicio, h.hora_inicio)))::numeric / 3600.0) AS horas
                FROM "Asistencia" a
                JOIN "Sesion" s ON s.id_sesion = a.id_sesion
                LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
                WHERE a.id_estudiante = @IdEstudiante
                  AND (CAST(@IdTaller AS bigint) IS NULL OR s.id_taller = @IdTaller)
                  AND (NOT CAST(@Semestre AS boolean) OR s.id_periodo = {PeriodoActual})
            ),
            hist AS (
                SELECT COALESCE(SUM(horas_emitidas), 0)    AS emitidas,
                       COALESCE(SUM(horas_registradas), 0) AS registradas
                FROM "Historial_Taller"
                WHERE id_estudiante = @IdEstudiante
                  AND (CAST(@IdTaller AS bigint) IS NULL OR id_taller = @IdTaller)
                  AND (NOT CAST(@Semestre AS boolean) OR id_periodo = {PeriodoActual})
            )
            SELECT GREATEST(ROUND(COALESCE(d.horas, 0), 2) - h.emitidas, 0) AS acumuladas,
                   GREATEST(h.emitidas - h.registradas, 0)                  AS pendientes_registrar,
                   h.registradas                                            AS registradas
            FROM dur d CROSS JOIN hist h
            """;
        return await conn.QuerySingleAsync<MiHorasDto>(sql, new { IdEstudiante = idEstudiante, IdTaller = idTaller, Semestre = soloSemestre });
    }

    /// <summary>Inscripción más antigua en el taller indicado, o entre todos los talleres si idTaller es null. Null = nunca inscrito.</summary>
    public async Task<DateOnly?> GetFechaInscripcionAsync(long idEstudiante, long? idTaller)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<DateOnly?>(
            """
            SELECT MIN(fecha_inicio) FROM "Inscripcion"
            WHERE id_estudiante = @IdEstudiante
              AND (CAST(@IdTaller AS bigint) IS NULL OR id_taller = @IdTaller)
            """,
            new { IdEstudiante = idEstudiante, IdTaller = idTaller });
    }

    public async Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante, long? idTaller)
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
              AND (CAST(@IdTaller AS bigint) IS NULL OR s.id_taller = @IdTaller)
            ORDER BY s.fecha, COALESCE(s.hora_inicio, h.hora_inicio)
            """;
        return await conn.QueryAsync<MiSesionDto>(sql, new { IdEstudiante = idEstudiante, IdTaller = idTaller });
    }
}
