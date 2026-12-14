using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/instructores")]
[Authorize(Roles = Roles.Administrador)]
public class InstructoresController(IInstructorService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Instructor>>> GetAll()
        => Ok(await service.GetAllAsync());

    [HttpGet("{idInstructor:long}")]
    public async Task<ActionResult<Instructor>> GetById(long idInstructor)
    {
        var item = await service.GetByIdAsync(idInstructor);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpGet("taller/{idTaller:long}")]
    public async Task<ActionResult<IEnumerable<Instructor>>> GetByTaller(long idTaller)
    {
        var items = await service.GetByTallerAsync(idTaller);
        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult<Instructor>> Create(InstructorRequest request)
    {
        var created = await service.CreateAsync(request);

        return CreatedAtAction(
            nameof(GetById),
            new { idInstructor = created.IdInstructor },
            created);
    }

    [HttpPut("{idInstructor:long}")]
    public async Task<ActionResult<Instructor>> Update(long idInstructor, InstructorRequest request)
    {
        var updated = await service.UpdateAsync(idInstructor, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idInstructor:long}")]
    public async Task<IActionResult> Delete(long idInstructor)
        => await service.DeleteAsync(idInstructor) ? NoContent() : NotFound();
}