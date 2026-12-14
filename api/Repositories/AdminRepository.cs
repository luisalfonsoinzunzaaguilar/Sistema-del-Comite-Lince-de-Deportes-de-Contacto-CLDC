using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Dtos;

namespace ComiteLince.Api.Repositories;

public interface IAdminRepository
{
    Task<AdminResumenResponse> GetResumenAsync();
    Task<IEnumerable<UsuarioAdminDto>> GetUsuariosAsync(string? rol, bool? activo, string? q);
    Task<UsuarioAdminDto?> GetUsuarioAsync(int idUsuario);
    Task<bool> LoginExisteAsync(string login, int? exceptoIdUsuario);
    Task<int> OtrosAdministradoresActivosAsync(int idUsuario);
    Task<int> CreateUsuarioAsync(string login, string passwordHash, string rol, long? idEstudiante, long? idInstructor, bool activo);
    Task<bool> UpdateUsuarioAsync(int idUsuario, string login, string rol, long? idEstudiante, long? idInstructor, bool activo);
    Task<bool> SetPasswordAsync(int idUsuario, string passwordHash);
    Task<bool> DeleteUsuarioAsync(int idUsuario);
}

public class AdminRepository(IDbConnectionFactory factory) : IAdminRepository
{
    private const string UsuarioSelect = """
        SELECT u.id_usuario, u.login, u.rol::text AS rol, u.id_estudiante, u.id_instructor, u.activo,
               COALESCE(e.nombre, i.nombre) AS nombre
        FROM usuario u
        LEFT JOIN "Estudiante" e ON e.id_estudiante = u.id_estudiante
        LEFT JOIN "Instructor" i ON i.id_instructor = u.id_instructor
        """;

    public async Task<AdminResumenResponse> GetResumenAsync()
    {
        using var conn = factory.CreateConnection();

        var porRol = (await conn.QueryAsync<AdminUsuariosRolDto>(
            """
            SELECT rol::text AS rol,
                   COUNT(*)::int AS total,
                   (COUNT(*) FILTER (WHERE activo))::int AS activos
            FROM usuario
            GROUP BY rol
            ORDER BY rol::text
            """)).ToList();

        var registros = await conn.QuerySingleAsync<AdminConteosDto>(
            """
            SELECT (SELECT COUNT(*) FROM "Estudiante")::int AS estudiantes,
                   (SELECT COUNT(*) FROM "Instructor")::int AS instructores,
                   (SELECT COUNT(*) FROM "Taller")::int     AS talleres,
                   (SELECT COUNT(*) FROM "Carrera")::int    AS carreras
            """);

        return new AdminResumenResponse
        {
            UsuariosTotal = porRol.Sum(r => r.Total),
            UsuariosActivos = porRol.Sum(r => r.Activos),
            PorRol = porRol,
            Registros = registros
        };
    }

    public async Task<IEnumerable<UsuarioAdminDto>> GetUsuariosAsync(string? rol, bool? activo, string? q)
    {
        using var conn = factory.CreateConnection();

        // Los comodines de LIKE escritos por el usuario se escapan para que se busquen literalmente.
        var patron = string.IsNullOrWhiteSpace(q)
            ? null
            : "%" + q.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_") + "%";

        return await conn.QueryAsync<UsuarioAdminDto>(
            $"""
            {UsuarioSelect}
            WHERE (@Rol::text IS NULL OR u.rol::text = @Rol)
              AND (@Activo::boolean IS NULL OR u.activo = @Activo)
              AND (@Patron::text IS NULL
                   OR u.login ILIKE @Patron
                   OR COALESCE(e.nombre, i.nombre, '') ILIKE @Patron)
            ORDER BY u.login
            """,
            new { Rol = rol, Activo = activo, Patron = patron });
    }

    public async Task<UsuarioAdminDto?> GetUsuarioAsync(int idUsuario)
    {
        using var conn = factory.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<UsuarioAdminDto>(
            $"{UsuarioSelect} WHERE u.id_usuario = @IdUsuario", new { IdUsuario = idUsuario });
    }

    public async Task<bool> LoginExisteAsync(string login, int? exceptoIdUsuario)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<bool>(
            "SELECT EXISTS (SELECT 1 FROM usuario WHERE login = @Login AND (@Excepto::int IS NULL OR id_usuario <> @Excepto))",
            new { Login = login, Excepto = exceptoIdUsuario });
    }

    public async Task<int> OtrosAdministradoresActivosAsync(int idUsuario)
    {
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<int>(
            $"SELECT COUNT(*)::int FROM usuario WHERE rol::text = '{Roles.Administrador}' AND activo AND id_usuario <> @IdUsuario",
            new { IdUsuario = idUsuario });
    }

    // 'rol' va como literal porque la columna es un enum de PostgreSQL y Npgsql manda los parámetros de texto como text.
    // Es seguro: el servicio solo llama a estos métodos con un valor que ya está en la lista Roles.Todos.
    public async Task<int> CreateUsuarioAsync(string login, string passwordHash, string rol, long? idEstudiante, long? idInstructor, bool activo)
    {
        EnsureRolValido(rol);
        using var conn = factory.CreateConnection();
        return await conn.ExecuteScalarAsync<int>(
            $"""
            INSERT INTO usuario (login, password_hash, rol, id_estudiante, id_instructor, activo)
            VALUES (@Login, @Hash, '{rol}', @IdEstudiante, @IdInstructor, @Activo)
            RETURNING id_usuario
            """,
            new { Login = login, Hash = passwordHash, IdEstudiante = idEstudiante, IdInstructor = idInstructor, Activo = activo });
    }

    public async Task<bool> UpdateUsuarioAsync(int idUsuario, string login, string rol, long? idEstudiante, long? idInstructor, bool activo)
    {
        EnsureRolValido(rol);
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync(
            $"""
            UPDATE usuario
            SET login = @Login, rol = '{rol}', id_estudiante = @IdEstudiante, id_instructor = @IdInstructor, activo = @Activo
            WHERE id_usuario = @IdUsuario
            """,
            new { IdUsuario = idUsuario, Login = login, IdEstudiante = idEstudiante, IdInstructor = idInstructor, Activo = activo });
        return rows > 0;
    }

    public async Task<bool> SetPasswordAsync(int idUsuario, string passwordHash)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync(
            "UPDATE usuario SET password_hash = @Hash WHERE id_usuario = @IdUsuario",
            new { IdUsuario = idUsuario, Hash = passwordHash });
        return rows > 0;
    }

    public async Task<bool> DeleteUsuarioAsync(int idUsuario)
    {
        using var conn = factory.CreateConnection();
        var rows = await conn.ExecuteAsync("DELETE FROM usuario WHERE id_usuario = @IdUsuario", new { IdUsuario = idUsuario });
        return rows > 0;
    }

    private static void EnsureRolValido(string rol)
    {
        if (!Roles.Todos.Contains(rol))
            throw new ArgumentException($"Rol inválido: {rol}", nameof(rol));
    }
}
