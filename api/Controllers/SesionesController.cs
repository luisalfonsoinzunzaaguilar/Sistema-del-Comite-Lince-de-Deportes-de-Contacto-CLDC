using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/sesiones")]
[Authorize(Roles = Roles.Administrador)]
public class SesionesController(ISesionService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Sesion>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idSesion:long}")]
    public async Task<ActionResult<Sesion>> GetById(long idSesion)
    {
        var item = await service.GetByIdAsync(idSesion);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Sesion>> Create(SesionRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idSesion = created.IdSesion }, created);
    }

    [HttpPut("{idSesion:long}")]
    public async Task<ActionResult<Sesion>> Update(long idSesion, SesionRequest request)
    {
        var updated = await service.UpdateAsync(idSesion, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idSesion:long}")]
    public async Task<IActionResult> Delete(long idSesion)
        => await service.DeleteAsync(idSesion) ? NoContent() : NotFound();
}
