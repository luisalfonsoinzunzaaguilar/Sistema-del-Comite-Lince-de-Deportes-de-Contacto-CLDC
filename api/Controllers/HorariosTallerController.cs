using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/horarios-taller")]
[Authorize(Roles = Roles.Administrador)]
public class HorariosTallerController(IHorarioTallerService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<HorarioTaller>>> GetAll()
        => Ok(await service.GetAllAsync());

    [HttpGet("{idHorarioTaller:long}")]
    public async Task<ActionResult<HorarioTaller>> GetById(long idHorarioTaller)
    {
        var item = await service.GetByIdAsync(idHorarioTaller);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("taller/{idTaller:long}")]
    public async Task<ActionResult<IEnumerable<HorarioTaller>>> GetByTaller(long idTaller)
    {
        var items = await service.GetByTallerAsync(idTaller);
        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult<HorarioTaller>> Create(HorarioTallerRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idHorarioTaller = created.IdHorarioTaller }, created);
    }

    [HttpPut("{idHorarioTaller:long}")]
    public async Task<ActionResult<HorarioTaller>> Update(long idHorarioTaller, HorarioTallerRequest request)
    {
        var updated = await service.UpdateAsync(idHorarioTaller, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idHorarioTaller:long}")]
    public async Task<IActionResult> Delete(long idHorarioTaller)
        => await service.DeleteAsync(idHorarioTaller) ? NoContent() : NotFound();
}