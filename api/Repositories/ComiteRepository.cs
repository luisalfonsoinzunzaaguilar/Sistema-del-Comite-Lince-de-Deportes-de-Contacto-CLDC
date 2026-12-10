using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;

namespace ComiteLince.Api.Repositories;

public interface IComiteRepository
{
    Task<IEnumerable<ComiteTallerDto>> GetTalleresAsync();
    Task<IEnumerable<ComitePeriodoDto>> GetPeriodosAsync();
    Task<long?> GetPeriodoActualAsync();
    Task<ComiteTallerDto?> GetTallerAsync(long idTaller);
    Task<ComitePeriodoDto?> GetPeriodoAsync(long idPeriodo);
    Task<string?> GetInstructorAsync(long idTaller, long idPeriodo);
    Task<ComiteHorasRow> GetHorasAsync(long idTaller, long idPeriodo);
    Task<ComiteMiembrosRow> GetMiembrosAsync(long idTaller, long idPeriodo);
    Task<IEnumerable<ComiteBarraDto>> GetPorCarreraAsync(long idTaller, long idPeriodo);
    Task<IEnumerable<ComiteBarraDto>> GetPorSemestreAsync(long idTaller, long idPeriodo);
    Task<IEnumerable<ComiteSesionDto>> GetSesionesAsync(DateOnly desde, DateOnly hasta);
    Task<ComiteSesionDetalleDto?> GetSesionAsync(long idSesion);
    Task<IEnumerable<ComiteAlumnoDto>> GetAsistentesAsync(long idSesion);
}

/// <summary>
/// Consultas de solo lectura del módulo del comité (todos los talleres).
/// Periodo actual = el Periodo con activo = true y fecha_inicio más reciente.
/// "Hoy" se calcula en America/Mazatlan (Culiacán), igual que en MiRepository e InstructorPanelRepository.
/// </summary>
public class ComiteRepository(IDbConnectionFactory factory) : IComiteRepository
{
    private const string PeriodoActual = """(SELECT id_periodo FROM "Periodo" WHERE activo = TRUE ORDER BY fecha_inicio DESC LIMIT 1)""";
    private const string Hoy = "(now() AT TIME ZONE 'America/Mazatlan')::date";

    // Fechas del periodo. "corte" = cierre del periodo, o hoy si el periodo sigue en curso.
    // La membresía y los movimientos (ganados / perdidos) se miden hasta el corte.
    private const string PeriodoCte = $"""
        p AS (
            SELECT fecha_inicio AS ini, LEAST(fecha_fin, {Hoy}) AS corte
            FROM "Periodo"
            WHERE id_periodo = @IdPeriodo
        )
        """;

    // Inscripción vigente en la fecha p.corte (misma regla que el panel del instructor: fecha_fin > fecha).
    private const string MiembroAlCorte = """
        n.id_taller = @IdTaller
        AND n.fecha_inicio <= p.corte
        AND (n.fecha_fin IS NULL OR n.fecha_fin > p.corte)
        """;

    // Duración de una sesión: horario propio de la sesión o, si no tiene, el de su horario del taller.
    private const string DuracionHoras = """
        EXTRACT(EPOCH FROM (COALESCE(s.hora_fin, h.hora_fin) - COALESCE(s.hora_inicio, h.hora_inicio)))::numeric / 3600.0
        """;

    public async Task<IEnumerable<ComiteTallerDto>> GetTalleresAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<ComiteTallerDto>(
            """SELECT id_taller, nombre FROM "Taller" ORDER BY nombre""");
    }

    public async Task<IEnumerable<ComitePeriodoDto>> GetPeriodosAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<ComitePeriodoDto>(
            """SELECT id_periodo, fecha_inicio, fecha_fin, activo FROM "Periodo" ORDER BY fecha_inicio DESC""");
    }

    public async Task<long?> GetPeriodoActualAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<long?>($"SELECT {PeriodoActual}");
    }

    public async Task<ComiteTallerDto?> GetTallerAsync(long idTaller)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<ComiteTallerDto>(
            """SELECT id_taller, nombre FROM "Taller" WHERE id_taller = @IdTaller""",
            new { IdTaller = idTaller });
    }

    public async Task<ComitePeriodoDto?> GetPeriodoAsync(long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<ComitePeriodoDto>(
            """SELECT id_periodo, fecha_inicio, fecha_fin, activo FROM "Periodo" WHERE id_periodo = @IdPeriodo""",
            new { IdPeriodo = idPeriodo });
    }

    public async Task<string?> GetInstructorAsync(long idTaller, long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<string?>(
            """
            SELECT string_agg(i.nombre, ', ' ORDER BY i.nombre)
            FROM "Taller_Periodo" tp
            JOIN "Instructor" i ON i.id_instructor = tp.id_instructor
            WHERE tp.id_taller = @IdTaller AND tp.id_periodo = @IdPeriodo
            """,
            new { IdTaller = idTaller, IdPeriodo = idPeriodo });
    }

    /// <summary>
    /// Por alumno: asistidas = duración de las sesiones a las que asistió en el taller y periodo;
    /// emitidas = Historial_Taller de ese taller y periodo. Acumuladas (pendientes de emitir) = asistidas − emitidas,
    /// con mínimo 0 por alumno, y luego se suman todos los alumnos. Emitidas también se suman.
    /// </summary>
    public async Task<ComiteHorasRow> GetHorasAsync(long idTaller, long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            WITH asistidas AS (
                SELECT a.id_estudiante, SUM({DuracionHoras}) AS horas
                FROM "Asistencia" a
                JOIN "Sesion" s ON s.id_sesion = a.id_sesion
                LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
                WHERE s.id_taller = @IdTaller AND s.id_periodo = @IdPeriodo
                GROUP BY a.id_estudiante
            ),
            emitidas AS (
                SELECT id_estudiante, SUM(horas_emitidas) AS horas
                FROM "Historial_Taller"
                WHERE id_taller = @IdTaller AND id_periodo = @IdPeriodo
                GROUP BY id_estudiante
            ),
            por_alumno AS (
                SELECT COALESCE(a.horas, 0) AS asistidas, COALESCE(e.horas, 0) AS emitidas
                FROM asistidas a
                FULL OUTER JOIN emitidas e ON e.id_estudiante = a.id_estudiante
            )
            SELECT COALESCE(ROUND(SUM(GREATEST(asistidas - emitidas, 0)), 2), 0) AS horas_acumuladas,
                   COALESCE(ROUND(SUM(emitidas), 2), 0) AS horas_emitidas
            FROM por_alumno
            """;
        return await conn.QuerySingleAsync<ComiteHorasRow>(sql, new { IdTaller = idTaller, IdPeriodo = idPeriodo });
    }

    public async Task<ComiteMiembrosRow> GetMiembrosAsync(long idTaller, long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            WITH {PeriodoCte}
            SELECT count(DISTINCT n.id_estudiante) FILTER (WHERE {MiembroAlCorte})::int AS total,
                   count(DISTINCT n.id_estudiante) FILTER (WHERE n.fecha_inicio BETWEEN p.ini AND p.corte)::int AS ganados,
                   count(DISTINCT n.id_estudiante) FILTER (WHERE n.fecha_fin BETWEEN p.ini AND p.corte)::int AS perdidos
            FROM p
            CROSS JOIN "Inscripcion" n
            WHERE n.id_taller = @IdTaller
            """;
        return await conn.QuerySingleAsync<ComiteMiembrosRow>(sql, new { IdTaller = idTaller, IdPeriodo = idPeriodo });
    }

    public async Task<IEnumerable<ComiteBarraDto>> GetPorCarreraAsync(long idTaller, long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            WITH {PeriodoCte}
            SELECT c.nombre AS etiqueta,
                   count(DISTINCT e.id_estudiante)::int AS cantidad
            FROM p
            JOIN "Inscripcion" n ON {MiembroAlCorte}
            JOIN "Estudiante" e ON e.id_estudiante = n.id_estudiante
            JOIN "Carrera" c ON c.id_carrera = e.id_carrera
            GROUP BY c.id_carrera, c.nombre
            ORDER BY cantidad DESC, c.nombre
            """;
        return await conn.QueryAsync<ComiteBarraDto>(sql, new { IdTaller = idTaller, IdPeriodo = idPeriodo });
    }

    public async Task<IEnumerable<ComiteBarraDto>> GetPorSemestreAsync(long idTaller, long idPeriodo)
    {
        using var conn = factory.CreateConnection();
        // semestre es un enum: ORDER BY lo ordena por el orden en que se declaró (1ero … 8vo, Postgrado).
        var sql = $"""
            WITH {PeriodoCte}
            SELECT e.semestre::text AS etiqueta,
                   count(DISTINCT e.id_estudiante)::int AS cantidad
            FROM p
            JOIN "Inscripcion" n ON {MiembroAlCorte}
            JOIN "Estudiante" e ON e.id_estudiante = n.id_estudiante
            GROUP BY e.semestre
            ORDER BY e.semestre
            """;
        return await conn.QueryAsync<ComiteBarraDto>(sql, new { IdTaller = idTaller, IdPeriodo = idPeriodo });
    }

    private const string SesionSelect = """
        SELECT s.id_sesion,
               s.id_taller,
               t.nombre AS taller,
               s.fecha,
               COALESCE(s.hora_inicio, h.hora_inicio) AS hora_inicio,
               COALESCE(s.hora_fin, h.hora_fin)       AS hora_fin,
               i.nombre AS instructor,
               (SELECT count(*) FROM "Asistencia" a WHERE a.id_sesion = s.id_sesion)::int AS asistentes
        FROM "Sesion" s
        JOIN "Taller" t ON t.id_taller = s.id_taller
        LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
        LEFT JOIN "Instructor" i ON i.id_instructor = s.id_instructor
        """;

    /// <summary>Sesiones ya realizadas (fecha ≤ hoy) entre dos fechas, de todos los talleres.</summary>
    public async Task<IEnumerable<ComiteSesionDto>> GetSesionesAsync(DateOnly desde, DateOnly hasta)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            {SesionSelect}
            WHERE s.fecha BETWEEN @Desde AND @Hasta
              AND s.fecha <= {Hoy}
            ORDER BY s.fecha, COALESCE(s.hora_inicio, h.hora_inicio), t.nombre
            """;
        return await conn.QueryAsync<ComiteSesionDto>(sql, new { Desde = desde, Hasta = hasta });
    }

    public async Task<ComiteSesionDetalleDto?> GetSesionAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        var sql = """
            SELECT s.id_sesion,
                   s.id_taller,
                   t.nombre AS taller,
                   s.fecha,
                   COALESCE(s.hora_inicio, h.hora_inicio) AS hora_inicio,
                   COALESCE(s.hora_fin, h.hora_fin)       AS hora_fin,
                   i.nombre AS instructor,
                   i.numero AS instructor_numero,
                   ROUND(EXTRACT(EPOCH FROM (COALESCE(s.hora_fin, h.hora_fin) - COALESCE(s.hora_inicio, h.hora_inicio)))::numeric / 3600.0, 2) AS duracion_horas,
                   (SELECT count(*) FROM "Asistencia" a WHERE a.id_sesion = s.id_sesion)::int AS asistentes
            FROM "Sesion" s
            JOIN "Taller" t ON t.id_taller = s.id_taller
            LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
            LEFT JOIN "Instructor" i ON i.id_instructor = s.id_instructor
            WHERE s.id_sesion = @IdSesion
            """;
        return await conn.QuerySingleOrDefaultAsync<ComiteSesionDetalleDto>(sql, new { IdSesion = idSesion });
    }

    public async Task<IEnumerable<ComiteAlumnoDto>> GetAsistentesAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        return await conn.QueryAsync<ComiteAlumnoDto>(
            """
            SELECT e.id_estudiante,
                   e.nombre,
                   e.matricula,
                   e.semestre::text AS semestre,
                   c.nombre AS carrera
            FROM "Asistencia" a
            JOIN "Estudiante" e ON e.id_estudiante = a.id_estudiante
            JOIN "Carrera" c ON c.id_carrera = e.id_carrera
            WHERE a.id_sesion = @IdSesion
            ORDER BY e.nombre
            """,
            new { IdSesion = idSesion });
    }
}
