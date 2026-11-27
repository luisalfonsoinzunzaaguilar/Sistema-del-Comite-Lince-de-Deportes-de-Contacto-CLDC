using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class HorarioTallerRequest
{
    [Range(1, long.MaxValue)]
    public long IdTaller { get; set; }

    public TimeOnly HoraInicio { get; set; }

    public TimeOnly HoraFin { get; set; }

    [Required]
    [AllowedValues("Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo")]
    public string DiaSemana { get; set; } = string.Empty;
}
