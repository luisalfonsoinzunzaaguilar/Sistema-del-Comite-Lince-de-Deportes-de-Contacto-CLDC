using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

/// <summary>Datos del estudiante autenticado. El id sale del claim "id_estudiante" del JWT, nunca de la URL.</summary>
[ApiController]
[Route("api/mi")]
[Authorize(Roles = Roles.Estudiante)]
public class MiController(IMiService service) : ControllerBase
{
    [HttpGet("resumen")]
    public async Task<ActionResult<MiResumenResponse>> GetResumen()
    {
        if (!TryGetIdEstudiante(out var idEstudiante))
            return Forbid();

        var resumen = await service.GetResumenAsync(idEstudiante);
        return resumen is null ? NotFound() : Ok(resumen);
    }

    /// <summary>Horas de un taller (?idTaller=) o de todos si se omite, más la fecha de inscripción correspondiente.</summary>
    [HttpGet("horas")]
    public async Task<IActionResult> GetHoras([FromQuery] long? idTaller)
    {
        if (!TryGetIdEstudiante(out var idEstudiante))
            return Forbid();

        var r = await service.GetHorasAsync(idEstudiante, idTaller);
        return r.Ok ? Ok(r.Value) : Problem(statusCode: r.Status, title: r.Message);
    }

    /// <summary>Sesiones del periodo actual; ?idTaller= limita a un solo taller.</summary>
    [HttpGet("calendario")]
    public async Task<ActionResult<IEnumerable<MiSesionDto>>> GetCalendario([FromQuery] long? idTaller)
    {
        if (!TryGetIdEstudiante(out var idEstudiante))
            return Forbid();

        return Ok(await service.GetCalendarioAsync(idEstudiante, idTaller));
    }

    private bool TryGetIdEstudiante(out long idEstudiante)
        => long.TryParse(User.FindFirst("id_estudiante")?.Value, out idEstudiante);
}
