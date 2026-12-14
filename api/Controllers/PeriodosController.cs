using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Services;

namespace ComiteLince.Api.Controllers;

[ApiController]
[Route("api/periodos")]
[Authorize(Roles = Roles.Administrador)]
public class PeriodosController(IPeriodoService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Periodo>>> GetAll() => Ok(await service.GetAllAsync());

    [HttpGet("{idPeriodo:long}")]
    public async Task<ActionResult<Periodo>> GetById(long idPeriodo)
    {
        var item = await service.GetByIdAsync(idPeriodo);
        return item is null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Periodo>> Create(PeriodoRequest request)
    {
        var created = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { idPeriodo = created.IdPeriodo }, created);
    }

    [HttpPut("{idPeriodo:long}")]
    public async Task<ActionResult<Periodo>> Update(long idPeriodo, PeriodoRequest request)
    {
        var updated = await service.UpdateAsync(idPeriodo, request);
        return updated is null ? NotFound() : Ok(updated);
    }

    [HttpDelete("{idPeriodo:long}")]
    public async Task<IActionResult> Delete(long idPeriodo)
        => await service.DeleteAsync(idPeriodo) ? NoContent() : NotFound();
}
