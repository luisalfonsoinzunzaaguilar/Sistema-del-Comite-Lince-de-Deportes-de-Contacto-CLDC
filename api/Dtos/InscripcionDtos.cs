using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class InscripcionRequest
{
    [Range(1, long.MaxValue)]
    public long IdTaller { get; set; }

    public DateOnly FechaInicio { get; set; }

    public DateOnly? FechaFin { get; set; }

    [Range(1, long.MaxValue)]
    public long IdEstudiante { get; set; }
}
