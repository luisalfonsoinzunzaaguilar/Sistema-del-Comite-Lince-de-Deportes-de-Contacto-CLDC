using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/inscripciones")]
[Authorize(Roles = Roles.Administrador)]
public class InscripcionesController(IInscripcionService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Inscripcion>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idInscripcion:long}")]
    public async Task<ActionResult<Inscripcion>> GetById(long idInscripcion)
    {
        var item = await service.GetByIdAsync(idInscripcion);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Inscripcion>> Create(InscripcionRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idInscripcion = created.IdInscripcion }, created);
    }

    [HttpPut("{idInscripcion:long}")]
    public async Task<ActionResult<Inscripcion>> Update(long idInscripcion, InscripcionRequest request)
    {
        var updated = await service.UpdateAsync(idInscripcion, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idInscripcion:long}")]
    public async Task<IActionResult> Delete(long idInscripcion)
        => await service.DeleteAsync(idInscripcion) ? NoContent() : NotFound();
}
