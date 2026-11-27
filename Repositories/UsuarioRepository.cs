using Dapper;
using Npgsql;

public interface IUsuarioRepository
{
    Task<Usuario?> GetByLoginAsync(string login);
}

public class UsuarioRepository : IUsuarioRepository
{
    // IMPORTANTE: debe ser el mismo nombre de cadena de conexión que usan
    // tus otros repositorios. Cámbialo aquí si el tuyo se llama distinto.
    private const string ConnectionName = "DefaultConnection";

    private readonly string _connectionString;

    public UsuarioRepository(IConfiguration config)
    {
        _connectionString = config.GetConnectionString(ConnectionName)
            ?? throw new InvalidOperationException(
                $"No se encontró la cadena de conexión '{ConnectionName}'.");
    }

    public async Task<Usuario?> GetByLoginAsync(string login)
    {
        const string sql = @"
            SELECT id_usuario    AS IdUsuario,
                   login         AS Login,
                   password_hash AS PasswordHash,
                   rol::text     AS Rol,
                   id_estudiante AS IdEstudiante,
                   id_instructor AS IdInstructor,
                   activo        AS Activo
            FROM usuario
            WHERE login = @login";

        await using var conn = new NpgsqlConnection(_connectionString);
        return await conn.QuerySingleOrDefaultAsync<Usuario>(sql, new { login });
    }
}
