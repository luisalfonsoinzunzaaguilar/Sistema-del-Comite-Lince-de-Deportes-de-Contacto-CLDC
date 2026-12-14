using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/estudiantes")]
[Authorize(Roles = Roles.Administrador)]
public class EstudiantesController(IEstudianteService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Estudiante>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idEstudiante:long}")]
    public async Task<ActionResult<Estudiante>> GetById(long idEstudiante)
    {
        var item = await service.GetByIdAsync(idEstudiante);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Estudiante>> Create(EstudianteRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idEstudiante = created.IdEstudiante }, created);
    }

    [HttpPut("{idEstudiante:long}")]
    public async Task<ActionResult<Estudiante>> Update(long idEstudiante, EstudianteRequest request)
    {
        var updated = await service.UpdateAsync(idEstudiante, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idEstudiante:long}")]
    public async Task<IActionResult> Delete(long idEstudiante)
        => await service.DeleteAsync(idEstudiante) ? NoContent() : NotFound();
}
