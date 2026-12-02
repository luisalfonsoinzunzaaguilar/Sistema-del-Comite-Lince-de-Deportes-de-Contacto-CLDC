public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
}

public class AuthService : IAuthService
{
    // Hash de relleno: se verifica cuando el usuario no existe para que el tiempo
    // de respuesta sea parecido y no se revele qué logins existen.
    private static readonly string DummyHash =
        BCrypt.Net.BCrypt.HashPassword("hash-de-relleno");

    private readonly IUsuarioRepository _repo;
    private readonly IJwtService _jwt;

    public AuthService(IUsuarioRepository repo, IJwtService jwt)
    {
        _repo = repo;
        _jwt = jwt;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        var usuario = await _repo.GetByLoginAsync(request.Login.Trim());

        var hash = usuario?.PasswordHash ?? DummyHash;
        var passwordOk = BCrypt.Net.BCrypt.Verify(request.Password, hash);

        // Mismo resultado para usuario inexistente, contraseña mala o cuenta inactiva
        if (usuario is null || !passwordOk || !usuario.Activo)
            return null;

        var (token, expira) = _jwt.Generar(usuario); //JWT Check

        return new LoginResponse(
            token, expira, usuario.IdUsuario, usuario.Rol,
            usuario.IdEstudiante, usuario.IdInstructor);
    }
}
