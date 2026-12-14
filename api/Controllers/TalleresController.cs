using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/talleres")]
[Authorize(Roles = Roles.Administrador)]
public class TalleresController(ITallerService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Taller>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idTaller:long}")]
    public async Task<ActionResult<Taller>> GetById(long idTaller)
    {
        var item = await service.GetByIdAsync(idTaller);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Taller>> Create(TallerRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idTaller = created.IdTaller }, created);
    }

    [HttpPut("{idTaller:long}")]
    public async Task<ActionResult<Taller>> Update(long idTaller, TallerRequest request)
    {
        var updated = await service.UpdateAsync(idTaller, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idTaller:long}")]
    public async Task<IActionResult> Delete(long idTaller)
        => await service.DeleteAsync(idTaller) ? NoContent() : NotFound();
}
