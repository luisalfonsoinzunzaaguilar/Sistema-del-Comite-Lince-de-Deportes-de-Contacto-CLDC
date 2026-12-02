using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

/// <summary>
/// Panel del instructor autenticado. El id sale del claim "id_instructor" del JWT, nunca de la URL,
/// y cada operación comprueba que el taller (o la sesión) pertenezca a un taller que el instructor imparte.
/// </summary>
[ApiController]
[Route("api/instructor")]
[Authorize(Roles = "instructor")]
public class InstructorPanelController(IInstructorPanelService service) : ControllerBase
{
    [HttpGet("resumen")]
    public async Task<IActionResult> GetResumen()
        => TryGetId(out var id) ? Responder(await service.GetResumenAsync(id)) : Forbid();

    // ----- Sesiones -----

    /// <summary>Sesiones del periodo actual de los talleres del instructor; ?idTaller= filtra por uno.</summary>
    [HttpGet("sesiones")]
    public async Task<IActionResult> GetSesiones([FromQuery] long? idTaller)
        => TryGetId(out var id) ? Responder(await service.GetSesionesAsync(id, idTaller)) : Forbid();

    [HttpPost("talleres/{idTaller:long}/sesiones")]
    public async Task<IActionResult> CreateSesion(long idTaller, PanelSesionRequest request)
        => TryGetId(out var id) ? Responder(await service.CreateSesionAsync(id, idTaller, request)) : Forbid();

    [HttpPut("sesiones/{idSesion:long}")]
    public async Task<IActionResult> UpdateSesion(long idSesion, PanelSesionRequest request)
        => TryGetId(out var id) ? Responder(await service.UpdateSesionAsync(id, idSesion, request)) : Forbid();

    [HttpDelete("sesiones/{idSesion:long}")]
    public async Task<IActionResult> DeleteSesion(long idSesion)
        => TryGetId(out var id) ? Responder(await service.DeleteSesionAsync(id, idSesion)) : Forbid();

    // ----- Asistencia -----

    /// <summary>Lista de asistencia: alumnos inscritos en la fecha de la sesión y si asistieron.</summary>
    [HttpGet("sesiones/{idSesion:long}/asistencia")]
    public async Task<IActionResult> GetAsistencia(long idSesion)
        => TryGetId(out var id) ? Responder(await service.GetAsistenciaAsync(id, idSesion)) : Forbid();

    /// <summary>Marca (asistio = true) o quita (false) la asistencia de un alumno.</summary>
    [HttpPut("sesiones/{idSesion:long}/asistencia")]
    public async Task<IActionResult> SetAsistencia(long idSesion, PanelAsistenciaRequest request)
        => TryGetId(out var id) ? Responder(await service.SetAsistenciaAsync(id, idSesion, request)) : Forbid();

    // ----- Alumnos -----

    /// <summary>Alumnos inscritos del taller con sus horas (semestre actual e histórico, de ese taller).</summary>
    [HttpGet("talleres/{idTaller:long}/alumnos")]
    public async Task<IActionResult> GetAlumnos(long idTaller)
        => TryGetId(out var id) ? Responder(await service.GetAlumnosAsync(id, idTaller)) : Forbid();

    /// <summary>Estudiantes que aún no están inscritos en el taller, para darlos de alta.</summary>
    [HttpGet("talleres/{idTaller:long}/estudiantes")]
    public async Task<IActionResult> BuscarEstudiantes(long idTaller, [FromQuery] string? q)
        => TryGetId(out var id) ? Responder(await service.BuscarEstudiantesAsync(id, idTaller, q)) : Forbid();

    [HttpPost("talleres/{idTaller:long}/alumnos")]
    public async Task<IActionResult> AltaAlumno(long idTaller, PanelAltaAlumnoRequest request)
        => TryGetId(out var id) ? Responder(await service.AltaAlumnoAsync(id, idTaller, request)) : Forbid();

    [HttpDelete("talleres/{idTaller:long}/alumnos/{idEstudiante:long}")]
    public async Task<IActionResult> BajaAlumno(long idTaller, long idEstudiante)
        => TryGetId(out var id) ? Responder(await service.BajaAlumnoAsync(id, idTaller, idEstudiante)) : Forbid();

    // ----- Catálogos para el formulario de sesión -----

    [HttpGet("talleres/{idTaller:long}/horarios")]
    public async Task<IActionResult> GetHorarios(long idTaller)
        => TryGetId(out var id) ? Responder(await service.GetHorariosAsync(id, idTaller)) : Forbid();

    [HttpGet("talleres/{idTaller:long}/instructores")]
    public async Task<IActionResult> GetInstructores(long idTaller)
        => TryGetId(out var id) ? Responder(await service.GetInstructoresAsync(id, idTaller)) : Forbid();

    private bool TryGetId(out long idInstructor)
        => long.TryParse(User.FindFirst("id_instructor")?.Value, out idInstructor);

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
