using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;

namespace ComiteLince.Api.Repositories;

public interface IInstructorPanelRepository
{
    Task<PanelInstructorDto?> GetInstructorAsync(long idInstructor);
    Task<IEnumerable<PanelTallerDto>> GetTalleresAsync(long idInstructor);
    Task<bool> ImparteTallerAsync(long idInstructor, long idTaller);
    Task<long?> GetPeriodoActualAsync();
    Task<IEnumerable<PanelSesionDto>> GetSesionesAsync(long idInstructor, long? idTaller);
    Task<PanelSesionDto?> GetSesionAsync(long idSesion);
    Task<int> CountAsistenciasAsync(long idSesion);
    Task<IEnumerable<PanelAsistenciaDto>> GetAsistenciaAsync(long idSesion);
    Task<bool> InscritoEnFechaAsync(long idTaller, long idEstudiante, DateOnly fecha);
    Task SetAsistenciaAsync(long idSesion, long idEstudiante, bool asistio);
    Task<IEnumerable<PanelAlumnoRow>> GetAlumnosAsync(long idTaller);
    Task<IEnumerable<PanelEstudianteDto>> BuscarEstudiantesAsync(long idTaller, string? q);
    Task<bool> EstudianteExisteAsync(long idEstudiante);
    Task<bool> AltaAlumnoAsync(long idTaller, long idEstudiante);
    Task<bool> BajaAlumnoAsync(long idTaller, long idEstudiante);
}

/// <summary>
/// Consultas del panel del instructor. Un instructor "imparte" un taller cuando existe una fila
/// activa en Instructor_Taller y el propio Instructor está activo (Taller_Periodo ya no filtra nada).
/// Periodo actual = el Periodo con activo = true y fecha_inicio más reciente.
/// "Hoy" se calcula en America/Mazatlan (Culiacán), igual que en MiRepository.
/// </summary>
public class InstructorPanelRepository(IDbConnectionFactory factory) : IInstructorPanelRepository
{
    private const string PeriodoActual = """(SELECT id_periodo FROM "Periodo" WHERE activo = TRUE ORDER BY fecha_inicio DESC LIMIT 1)""";
    private const string Hoy = "(now() AT TIME ZONE 'America/Mazatlan')::date";

    // Alumno inscrito en el taller en la fecha s.fecha de una sesión.
    private const string InscritoEnSesion = """
        n.id_taller = s.id_taller
        AND s.fecha >= n.fecha_inicio
        AND (n.fecha_fin IS NULL OR s.fecha <= n.fecha_fin)
        """;

    public async Task<PanelInstructorDto?> GetInstructorAsync(long idInstructor)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<PanelInstructorDto>(
            """SELECT nombre, numero FROM "Instructor" WHERE id_instructor = @IdInstructor AND activo = TRUE""",
            new { IdInstructor = idInstructor });
    }

    public async Task<IEnumerable<PanelTallerDto>> GetTalleresAsync(long idInstructor)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            SELECT t.id_taller,
                   t.nombre,
                   (SELECT count(DISTINCT n.id_estudiante)
                      FROM "Inscripcion" n
                     WHERE n.id_taller = t.id_taller
                       AND n.fecha_inicio <= {Hoy}
                       AND (n.fecha_fin IS NULL OR n.fecha_fin > {Hoy}))::int AS alumnos
            FROM "Instructor_Taller" it
            JOIN "Instructor" i ON i.id_instructor = it.id_instructor
            JOIN "Taller" t ON t.id_taller = it.id_taller
            WHERE it.id_instructor = @IdInstructor
              AND it.activo = TRUE
              AND i.activo = TRUE
              AND t.activo = TRUE
            ORDER BY t.nombre
            """;
        return await conn.QueryAsync<PanelTallerDto>(sql, new { IdInstructor = idInstructor });
    }

    public async Task<bool> ImparteTallerAsync(long idInstructor, long idTaller)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<bool>(
            """
            SELECT EXISTS (
                SELECT 1
                FROM "Instructor_Taller" it
                JOIN "Instructor" i ON i.id_instructor = it.id_instructor
                WHERE it.id_instructor = @IdInstructor
                  AND it.id_taller = @IdTaller
                  AND it.activo = TRUE
                  AND i.activo = TRUE)
            """,
            new { IdInstructor = idInstructor, IdTaller = idTaller });
    }

    public async Task<long?> GetPeriodoActualAsync()
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<long?>($"SELECT {PeriodoActual}");
    }

    public async Task<IEnumerable<PanelSesionDto>> GetSesionesAsync(long idInstructor, long? idTaller)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            {SesionSelect}
            WHERE s.id_periodo = {PeriodoActual}
              AND (CAST(@IdTaller AS bigint) IS NULL OR s.id_taller = @IdTaller)
              AND s.id_taller IN (
                    SELECT it.id_taller
                    FROM "Instructor_Taller" it
                    JOIN "Instructor" ii ON ii.id_instructor = it.id_instructor
                    WHERE it.id_instructor = @IdInstructor AND it.activo = TRUE AND ii.activo = TRUE)
            ORDER BY s.fecha, COALESCE(s.hora_inicio, h.hora_inicio)
            """;
        return await conn.QueryAsync<PanelSesionDto>(sql, new { IdInstructor = idInstructor, IdTaller = idTaller });
    }

    public async Task<PanelSesionDto?> GetSesionAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<PanelSesionDto>(
            $"{SesionSelect} WHERE s.id_sesion = @IdSesion",
            new { IdSesion = idSesion });
    }

    private const string SesionSelect = $"""
        SELECT s.id_sesion,
               s.id_taller,
               t.nombre AS taller,
               s.fecha,
               COALESCE(s.hora_inicio, h.hora_inicio) AS hora_inicio,
               COALESCE(s.hora_fin, h.hora_fin)       AS hora_fin,
               s.id_horario_taller,
               s.id_instructor,
               i.nombre AS instructor,
               (SELECT count(*) FROM "Asistencia" a WHERE a.id_sesion = s.id_sesion)::int AS asistentes,
               (SELECT count(DISTINCT n.id_estudiante) FROM "Inscripcion" n WHERE {InscritoEnSesion})::int AS inscritos
        FROM "Sesion" s
        JOIN "Taller" t ON t.id_taller = s.id_taller
        LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
        LEFT JOIN "Instructor" i ON i.id_instructor = s.id_instructor
        """;

    public async Task<int> CountAsistenciasAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<int>(
            """SELECT count(*)::int FROM "Asistencia" WHERE id_sesion = @IdSesion""",
            new { IdSesion = idSesion });
    }

    public async Task<IEnumerable<PanelAsistenciaDto>> GetAsistenciaAsync(long idSesion)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            SELECT DISTINCT e.id_estudiante,
                   e.nombre,
                   e.matricula,
                   (a.id_sesion IS NOT NULL) AS asistio
            FROM "Sesion" s
            JOIN "Inscripcion" n ON {InscritoEnSesion}
            JOIN "Estudiante" e ON e.id_estudiante = n.id_estudiante
            LEFT JOIN "Asistencia" a ON a.id_sesion = s.id_sesion AND a.id_estudiante = e.id_estudiante
            WHERE s.id_sesion = @IdSesion
            ORDER BY e.nombre
            """;
        return await conn.QueryAsync<PanelAsistenciaDto>(sql, new { IdSesion = idSesion });
    }

    public async Task<bool> InscritoEnFechaAsync(long idTaller, long idEstudiante, DateOnly fecha)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<bool>(
            """
            SELECT EXISTS (
                SELECT 1 FROM "Inscripcion" n
                WHERE n.id_taller = @IdTaller
                  AND n.id_estudiante = @IdEstudiante
                  AND @Fecha >= n.fecha_inicio
                  AND (n.fecha_fin IS NULL OR @Fecha <= n.fecha_fin))
            """,
            new { IdTaller = idTaller, IdEstudiante = idEstudiante, Fecha = fecha });
    }

    public async Task SetAsistenciaAsync(long idSesion, long idEstudiante, bool asistio)
    {
        using var conn = factory.CreateConnection();
        var sql = asistio
            ? """INSERT INTO "Asistencia" (id_sesion, id_estudiante) VALUES (@IdSesion, @IdEstudiante) ON CONFLICT DO NOTHING"""
            : """DELETE FROM "Asistencia" WHERE id_sesion = @IdSesion AND id_estudiante = @IdEstudiante""";
        await conn.ExecuteAsync(sql, new { IdSesion = idSesion, IdEstudiante = idEstudiante });
    }

    public async Task<IEnumerable<PanelAlumnoRow>> GetAlumnosAsync(long idTaller)
    {
        using var conn = factory.CreateConnection();

        // Acumuladas = duración de las sesiones asistidas (horario propio de la sesión o, si no tiene, el del horario del taller).
        // Emitidas = Historial_Taller. Todo se limita al taller indicado.
        var sql = $"""
            WITH dur AS (
                SELECT a.id_estudiante,
                       s.id_periodo,
                       EXTRACT(EPOCH FROM (COALESCE(s.hora_fin, h.hora_fin) - COALESCE(s.hora_inicio, h.hora_inicio)))::numeric / 3600.0 AS horas
                FROM "Asistencia" a
                JOIN "Sesion" s ON s.id_sesion = a.id_sesion
                LEFT JOIN "Horario_Taller" h ON h.id_horario_taller = s.id_horario_taller
                WHERE s.id_taller = @IdTaller
            ),
            acum AS (
                SELECT id_estudiante,
                       SUM(horas) FILTER (WHERE id_periodo = {PeriodoActual}) AS semestre,
                       SUM(horas) AS historico
                FROM dur
                GROUP BY id_estudiante
            ),
            emi AS (
                SELECT id_estudiante,
                       SUM(horas_emitidas) FILTER (WHERE id_periodo = {PeriodoActual}) AS semestre,
                       SUM(horas_emitidas) AS historico
                FROM "Historial_Taller"
                WHERE id_taller = @IdTaller
                GROUP BY id_estudiante
            )
            SELECT e.id_estudiante,
                   e.nombre,
                   e.matricula,
                   e.semestre::text AS semestre,
                   n.fecha_inicio AS fecha_inscripcion,
                   COALESCE(ROUND(a.semestre, 2), 0)  AS acumuladas_semestre,
                   COALESCE(m.semestre, 0)::int       AS emitidas_semestre,
                   COALESCE(ROUND(a.historico, 2), 0) AS acumuladas_historico,
                   COALESCE(m.historico, 0)::int      AS emitidas_historico
            FROM "Inscripcion" n
            JOIN "Estudiante" e ON e.id_estudiante = n.id_estudiante
            LEFT JOIN acum a ON a.id_estudiante = e.id_estudiante
            LEFT JOIN emi  m ON m.id_estudiante = e.id_estudiante
            WHERE n.id_taller = @IdTaller
              AND n.fecha_inicio <= {Hoy}
              AND (n.fecha_fin IS NULL OR n.fecha_fin > {Hoy})
            ORDER BY e.nombre
            """;
        return await conn.QueryAsync<PanelAlumnoRow>(sql, new { IdTaller = idTaller });
    }

    public async Task<IEnumerable<PanelEstudianteDto>> BuscarEstudiantesAsync(long idTaller, string? q)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            SELECT e.id_estudiante, e.nombre, e.matricula, e.semestre::text AS semestre
            FROM "Estudiante" e
            WHERE (@Q = '' OR e.nombre ILIKE '%' || @Q || '%' OR e.matricula ILIKE '%' || @Q || '%')
              AND NOT EXISTS (
                    SELECT 1 FROM "Inscripcion" n
                    WHERE n.id_taller = @IdTaller
                      AND n.id_estudiante = e.id_estudiante
                      AND (n.fecha_fin IS NULL OR n.fecha_fin > {Hoy}))
            ORDER BY e.nombre
            LIMIT 20
            """;
        return await conn.QueryAsync<PanelEstudianteDto>(sql, new { IdTaller = idTaller, Q = (q ?? string.Empty).Trim() });
    }

    public async Task<bool> EstudianteExisteAsync(long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<bool>(
            """SELECT EXISTS (SELECT 1 FROM "Estudiante" WHERE id_estudiante = @IdEstudiante)""",
            new { IdEstudiante = idEstudiante });
    }

    /// <summary>Inscribe desde hoy. Devuelve false si el alumno ya está inscrito (vigente) en ese taller.</summary>
    public async Task<bool> AltaAlumnoAsync(long idTaller, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            INSERT INTO "Inscripcion" (id_taller, fecha_inicio, fecha_fin, id_estudiante)
            SELECT @IdTaller, {Hoy}, NULL::date, @IdEstudiante
            WHERE NOT EXISTS (
                SELECT 1 FROM "Inscripcion" n
                WHERE n.id_taller = @IdTaller
                  AND n.id_estudiante = @IdEstudiante
                  AND (n.fecha_fin IS NULL OR n.fecha_fin > {Hoy}))
            """;
        return await conn.ExecuteAsync(sql, new { IdTaller = idTaller, IdEstudiante = idEstudiante }) > 0;
    }

    /// <summary>Baja = cerrar la inscripción con fecha_fin = hoy. Nunca se borra: el historial se conserva.</summary>
    public async Task<bool> BajaAlumnoAsync(long idTaller, long idEstudiante)
    {
        using var conn = factory.CreateConnection();
        var sql = $"""
            UPDATE "Inscripcion"
               SET fecha_fin = {Hoy}
             WHERE id_taller = @IdTaller
               AND id_estudiante = @IdEstudiante
               AND (fecha_fin IS NULL OR fecha_fin > {Hoy})
            """;
        return await conn.ExecuteAsync(sql, new { IdTaller = idTaller, IdEstudiante = idEstudiante }) > 0;
    }
}
