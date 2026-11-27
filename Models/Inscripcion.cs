namespace ComiteLince.Api.Models;

public class Inscripcion
{
    public long IdInscripcion { get; set; }
    public long IdTaller { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly? FechaFin { get; set; }
    public long IdEstudiante { get; set; }
}
