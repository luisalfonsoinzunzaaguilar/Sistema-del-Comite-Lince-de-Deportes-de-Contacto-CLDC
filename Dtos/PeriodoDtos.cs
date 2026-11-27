using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class PeriodoRequest
{
    public DateOnly FechaInicio { get; set; }

    public DateOnly FechaFin { get; set; }

    public bool Activo { get; set; }
}
