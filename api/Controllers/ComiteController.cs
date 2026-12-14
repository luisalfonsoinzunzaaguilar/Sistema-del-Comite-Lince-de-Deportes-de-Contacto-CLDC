using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

/// <summary>
/// Módulo del comité: solo lectura, de todos los talleres y periodos.
/// Exige el rol "comite" (o "administrador", que puede consultarlo) en el JWT.
/// </summary>
[ApiController]
[Route("api/comite")]
[Authorize(Roles = Roles.Comite + "," + Roles.Administrador)]
public class ComiteController(IComiteService service) : ControllerBase
{
    /// <summary>Talleres y periodos disponibles para filtrar, y el periodo actual.</summary>
    [HttpGet("filtros")]
    public async Task<ActionResult<ComiteFiltrosResponse>> GetFiltros()
        => Ok(await service.GetFiltrosAsync());

    /// <summary>Panel de un taller en un periodo: instructor, horas, miembros y distribuciones.</summary>
    [HttpGet("panel")]
    public async Task<IActionResult> GetPanel([FromQuery] long idTaller, [FromQuery] long idPeriodo)
        => Responder(await service.GetPanelAsync(idTaller, idPeriodo));

    /// <summary>Sesiones ya realizadas de todos los talleres en un mes (para el calendario).</summary>
    [HttpGet("sesiones")]
    public async Task<IActionResult> GetSesiones([FromQuery] int anio, [FromQuery] int mes)
        => Responder(await service.GetSesionesAsync(anio, mes));

    /// <summary>Detalle de una sesión: instructor y alumnos que asistieron.</summary>
    [HttpGet("sesiones/{idSesion:long}")]
    public async Task<IActionResult> GetSesion(long idSesion)
        => Responder(await service.GetSesionAsync(idSesion));

    private IActionResult Responder<T>(PanelResult<T> r)
        => r.Ok ? Ok(r.Value) : Problem(statusCode: r.Status, title: r.Message);
}
