using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/asistencias")]
[Authorize(Roles = Roles.Administrador)]
public class AsistenciasController(IAsistenciaService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Asistencia>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idSesion:long}/{idEstudiante:long}")]
    public async Task<ActionResult<Asistencia>> GetById(long idSesion, long idEstudiante)
    {
        var item = await service.GetByIdAsync(idSesion, idEstudiante);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Asistencia>> Create(AsistenciaCreateRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idSesion = created.IdSesion, idEstudiante = created.IdEstudiante }, created);
    }

    [HttpDelete("{idSesion:long}/{idEstudiante:long}")]
    public async Task<IActionResult> Delete(long idSesion, long idEstudiante)
        => await service.DeleteAsync(idSesion, idEstudiante) ? NoContent() : NotFound();
}
