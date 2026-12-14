using ComiteLince.Api.Dtos;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IAdminService
{
    Task<PanelResult<AdminResumenResponse>> GetResumenAsync();
    Task<PanelResult<IEnumerable<UsuarioAdminDto>>> GetUsuariosAsync(string? rol, bool? activo, string? q);
    Task<PanelResult<UsuarioAdminDto>> GetUsuarioAsync(int idUsuario);
    Task<PanelResult<UsuarioAdminDto>> CreateUsuarioAsync(UsuarioAdminCreateRequest request);
    Task<PanelResult<UsuarioAdminDto>> UpdateUsuarioAsync(int idAdminActual, int idUsuario, UsuarioAdminUpdateRequest request);
    Task<PanelResult<object>> SetPasswordAsync(int idUsuario, UsuarioPasswordRequest request);
    Task<PanelResult<object>> DeleteUsuarioAsync(int idAdminActual, int idUsuario);
}

public class AdminService(IAdminRepository repository) : IAdminService
{
    private static PanelResult<T> Error<T>(int status, string msg) => new(default, status, msg);

    public async Task<PanelResult<AdminResumenResponse>> GetResumenAsync()
        => new(await repository.GetResumenAsync());

    public async Task<PanelResult<IEnumerable<UsuarioAdminDto>>> GetUsuariosAsync(string? rol, bool? activo, string? q)
    {
        var rolNormalizado = string.IsNullOrWhiteSpace(rol) ? null : rol.Trim().ToLowerInvariant();
        if (rolNormalizado is not null && !Roles.Todos.Contains(rolNormalizado))
            return Error<IEnumerable<UsuarioAdminDto>>(400, "Rol inválido.");

        return new(await repository.GetUsuariosAsync(rolNormalizado, activo, q));
    }

    public async Task<PanelResult<UsuarioAdminDto>> GetUsuarioAsync(int idUsuario)
    {
        var usuario = await repository.GetUsuarioAsync(idUsuario);
        return usuario is null ? Error<UsuarioAdminDto>(404, "No existe ese usuario.") : new(usuario);
    }

    public async Task<PanelResult<UsuarioAdminDto>> CreateUsuarioAsync(UsuarioAdminCreateRequest request)
    {
        var rol = request.Rol.Trim().ToLowerInvariant();
        var login = request.Login.Trim();

        var invalido = ValidarCuenta(login, rol, request.IdEstudiante, request.IdInstructor);
        if (invalido is not null)
            return Error<UsuarioAdminDto>(400, invalido);

        if (await repository.LoginExisteAsync(login, null))
            return Error<UsuarioAdminDto>(409, "Ya existe un usuario con ese login.");

        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        var id = await repository.CreateUsuarioAsync(login, hash, rol, request.IdEstudiante, request.IdInstructor, request.Activo);

        return new((await repository.GetUsuarioAsync(id))!, 201);
    }

    public async Task<PanelResult<UsuarioAdminDto>> UpdateUsuarioAsync(int idAdminActual, int idUsuario, UsuarioAdminUpdateRequest request)
    {
        var actual = await repository.GetUsuarioAsync(idUsuario);
        if (actual is null)
            return Error<UsuarioAdminDto>(404, "No existe ese usuario.");

        var rol = request.Rol.Trim().ToLowerInvariant();
        var login = request.Login.Trim();

        var invalido = ValidarCuenta(login, rol, request.IdEstudiante, request.IdInstructor);
        if (invalido is not null)
            return Error<UsuarioAdminDto>(400, invalido);

        if (idUsuario == idAdminActual)
        {
            if (rol != actual.Rol)
                return Error<UsuarioAdminDto>(400, "No puedes cambiar tu propio rol.");
            if (!request.Activo)
                return Error<UsuarioAdminDto>(400, "No puedes desactivar tu propia cuenta.");
        }

        var dejaDeSerAdminActivo = actual.Rol == Roles.Administrador && actual.Activo
            && (rol != Roles.Administrador || !request.Activo);
        if (dejaDeSerAdminActivo && await repository.OtrosAdministradoresActivosAsync(idUsuario) == 0)
            return Error<UsuarioAdminDto>(400, "Debe quedar al menos un administrador activo.");

        if (await repository.LoginExisteAsync(login, idUsuario))
            return Error<UsuarioAdminDto>(409, "Ya existe un usuario con ese login.");

        await repository.UpdateUsuarioAsync(idUsuario, login, rol, request.IdEstudiante, request.IdInstructor, request.Activo);

        return new((await repository.GetUsuarioAsync(idUsuario))!);
    }

    public async Task<PanelResult<object>> SetPasswordAsync(int idUsuario, UsuarioPasswordRequest request)
    {
        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        return await repository.SetPasswordAsync(idUsuario, hash)
            ? new(null, 204)
            : Error<object>(404, "No existe ese usuario.");
    }

    public async Task<PanelResult<object>> DeleteUsuarioAsync(int idAdminActual, int idUsuario)
    {
        if (idUsuario == idAdminActual)
            return Error<object>(400, "No puedes eliminar tu propia cuenta.");

        var actual = await repository.GetUsuarioAsync(idUsuario);
        if (actual is null)
            return Error<object>(404, "No existe ese usuario.");

        if (actual.Rol == Roles.Administrador && actual.Activo
            && await repository.OtrosAdministradoresActivosAsync(idUsuario) == 0)
            return Error<object>(400, "Debe quedar al menos un administrador activo.");

        await repository.DeleteUsuarioAsync(idUsuario);
        return new(null, 204);
    }

    /// <summary>Reglas de la cuenta: rol válido y vínculo con estudiante/instructor según el rol.</summary>
    private static string? ValidarCuenta(string login, string rol, long? idEstudiante, long? idInstructor)
    {
        if (login.Length == 0)
            return "El login es obligatorio.";

        if (!Roles.Todos.Contains(rol))
            return "Rol inválido. Usa administrador, comite, instructor o estudiante.";

        return rol switch
        {
            Roles.Estudiante when idEstudiante is null || idEstudiante <= 0
                => "Una cuenta de estudiante necesita idEstudiante.",
            Roles.Estudiante when idInstructor is not null
                => "Una cuenta de estudiante no puede tener idInstructor.",
            Roles.Instructor when idInstructor is null || idInstructor <= 0
                => "Una cuenta de instructor necesita idInstructor.",
            Roles.Instructor when idEstudiante is not null
                => "Una cuenta de instructor no puede tener idEstudiante.",
            Roles.Administrador or Roles.Comite when idEstudiante is not null || idInstructor is not null
                => "Las cuentas de administrador y comité no se vinculan a un estudiante ni a un instructor.",
            _ => null
        };
    }
}
