using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

/// <summary>
/// Módulo del administrador: resumen del sistema y gestión de las cuentas de acceso (usuarios).
/// El catálogo (talleres, carreras, periodos, instructores, estudiantes, horarios, etc.) se administra con los
/// controladores CRUD existentes, que también exigen el rol "administrador".
/// El id del administrador sale del claim "sub" del JWT, nunca de la URL.
/// </summary>
[ApiController]
[Route("api/admin")]
[Authorize(Roles = Roles.Administrador)]
public class AdminController(IAdminService service) : ControllerBase
{
    /// <summary>Totales de cuentas por rol y de registros del sistema.</summary>
    [HttpGet("resumen")]
    public async Task<IActionResult> GetResumen()
        => Responder(await service.GetResumenAsync());

    /// <summary>Cuentas de acceso; filtros opcionales: ?rol=, ?activo= y ?q= (login o nombre).</summary>
    [HttpGet("usuarios")]
    public async Task<IActionResult> GetUsuarios([FromQuery] string? rol, [FromQuery] bool? activo, [FromQuery] string? q)
        => Responder(await service.GetUsuariosAsync(rol, activo, q));

    [HttpGet("usuarios/{idUsuario:int}")]
    public async Task<IActionResult> GetUsuario(int idUsuario)
        => Responder(await service.GetUsuarioAsync(idUsuario));

    /// <summary>Crea una cuenta. estudiante requiere idEstudiante; instructor requiere idInstructor.</summary>
    [HttpPost("usuarios")]
    public async Task<IActionResult> CreateUsuario(UsuarioAdminCreateRequest request)
        => Responder(await service.CreateUsuarioAsync(request));

    [HttpPut("usuarios/{idUsuario:int}")]
    public async Task<IActionResult> UpdateUsuario(int idUsuario, UsuarioAdminUpdateRequest request)
        => TryGetIdAdmin(out var idAdmin) ? Responder(await service.UpdateUsuarioAsync(idAdmin, idUsuario, request)) : Forbid();

    /// <summary>Restablece la contraseña de una cuenta.</summary>
    [HttpPut("usuarios/{idUsuario:int}/password")]
    public async Task<IActionResult> SetPassword(int idUsuario, UsuarioPasswordRequest request)
        => Responder(await service.SetPasswordAsync(idUsuario, request));

    [HttpDelete("usuarios/{idUsuario:int}")]
    public async Task<IActionResult> DeleteUsuario(int idUsuario)
        => TryGetIdAdmin(out var idAdmin) ? Responder(await service.DeleteUsuarioAsync(idAdmin, idUsuario)) : Forbid();

    private bool TryGetIdAdmin(out int idAdmin)
        => int.TryParse(User.FindFirst("sub")?.Value, out idAdmin);

    private IActionResult Responder<T>(PanelResult<T> r)
    {
        if (!r.Ok)
            return Problem(statusCode: r.Status, title: r.Message);

        return r.Status switch
        {
            204 => NoContent(),
            201 => StatusCode(201, r.Value),
            _ => Ok(r.Value)
        };
    }
}
