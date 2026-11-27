using ComiteLince.Api.Data;
using Dapper;

public interface IUsuarioRepository
{
    Task<Usuario?> GetByLoginAsync(string login);
}

public class UsuarioRepository : IUsuarioRepository
{
    private readonly IDbConnectionFactory _db;

    public UsuarioRepository(IDbConnectionFactory db) => _db = db;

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

        await using var conn = _db.CreateConnection();
        return await conn.QuerySingleOrDefaultAsync<Usuario>(sql, new { login });
    }
}