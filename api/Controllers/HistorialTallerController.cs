using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/historial-taller")]
[Authorize(Roles = Roles.Administrador)]
public class HistorialTallerController(IHistorialTallerService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<HistorialTaller>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idTaller:long}/{idPeriodo:long}/{idEstudiante:long}")]
    public async Task<ActionResult<HistorialTaller>> GetById(long idTaller, long idPeriodo, long idEstudiante)
    {
        var item = await service.GetByIdAsync(idTaller, idPeriodo, idEstudiante);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<HistorialTaller>> Create(HistorialTallerCreateRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idTaller = created.IdTaller, idPeriodo = created.IdPeriodo, idEstudiante = created.IdEstudiante }, created);
    }

    [HttpPut("{idTaller:long}/{idPeriodo:long}/{idEstudiante:long}")]
    public async Task<ActionResult<HistorialTaller>> Update(long idTaller, long idPeriodo, long idEstudiante, HistorialTallerUpdateRequest request)
    {
        var updated = await service.UpdateAsync(idTaller, idPeriodo, idEstudiante, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idTaller:long}/{idPeriodo:long}/{idEstudiante:long}")]
    public async Task<IActionResult> Delete(long idTaller, long idPeriodo, long idEstudiante)
        => await service.DeleteAsync(idTaller, idPeriodo, idEstudiante) ? NoContent() : NotFound();
}
