using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class SesionRequest
{
    [Range(1, long.MaxValue)]
    public long IdTaller { get; set; }

    [Range(1, long.MaxValue)]
    public long IdPeriodo { get; set; }

    public long? IdInstructor { get; set; }

    public long? IdHorarioTaller { get; set; }

    public DateOnly Fecha { get; set; }

    public TimeOnly? HoraInicio { get; set; }

    public TimeOnly? HoraFin { get; set; }
}
