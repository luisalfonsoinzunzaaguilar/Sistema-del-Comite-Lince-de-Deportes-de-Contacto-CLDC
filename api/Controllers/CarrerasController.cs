using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/carreras")]
[Authorize(Roles = Roles.Administrador)]
public class CarrerasController(ICarreraService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Carrera>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idCarrera:long}")]
    public async Task<ActionResult<Carrera>> GetById(long idCarrera)
    {
        var item = await service.GetByIdAsync(idCarrera);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Carrera>> Create(CarreraRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idCarrera = created.IdCarrera }, created);
    }

    [HttpPut("{idCarrera:long}")]
    public async Task<ActionResult<Carrera>> Update(long idCarrera, CarreraRequest request)
    {
        var updated = await service.UpdateAsync(idCarrera, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idCarrera:long}")]
    public async Task<IActionResult> Delete(long idCarrera)
        => await service.DeleteAsync(idCarrera) ? NoContent() : NotFound();
}
