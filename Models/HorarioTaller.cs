namespace ComiteLince.Api.Models;

public class HorarioTaller
{
    public long IdHorarioTaller { get; set; }
    public DateTime CreatedAt { get; set; }
    public long IdTaller { get; set; }
    public TimeOnly HoraInicio { get; set; }
    public TimeOnly HoraFin { get; set; }
    public string DiaSemana { get; set; } = string.Empty;
}
