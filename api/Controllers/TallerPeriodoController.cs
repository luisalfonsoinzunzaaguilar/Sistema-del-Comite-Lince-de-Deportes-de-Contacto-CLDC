using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/taller-periodo")]
[Authorize(Roles = Roles.Administrador)]
public class TallerPeriodoController(ITallerPeriodoService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TallerPeriodo>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idPeriodo:long}/{idTaller:long}/{idInstructor:long}")]
    public async Task<ActionResult<TallerPeriodo>> GetById(long idPeriodo, long idTaller, long idInstructor)
    {
        var item = await service.GetByIdAsync(idPeriodo, idTaller, idInstructor);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<TallerPeriodo>> Create(TallerPeriodoCreateRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idPeriodo = created.IdPeriodo, idTaller = created.IdTaller, idInstructor = created.IdInstructor }, created);
    }

    [HttpDelete("{idPeriodo:long}/{idTaller:long}/{idInstructor:long}")]
    public async Task<IActionResult> Delete(long idPeriodo, long idTaller, long idInstructor)
        => await service.DeleteAsync(idPeriodo, idTaller, idInstructor) ? NoContent() : NotFound();
}
