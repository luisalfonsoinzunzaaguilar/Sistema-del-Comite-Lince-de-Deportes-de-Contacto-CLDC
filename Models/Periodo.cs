namespace ComiteLince.Api.Models;

public class Periodo
{
    public long IdPeriodo { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly FechaFin { get; set; }
    public bool Activo { get; set; }
}
