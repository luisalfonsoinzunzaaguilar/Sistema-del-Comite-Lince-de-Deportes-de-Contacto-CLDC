namespace ComiteLince.Api.Models;

public class Sesion
{
    public long IdSesion { get; set; }
    public DateTime CreatedAt { get; set; }
    public long IdTaller { get; set; }
    public long IdPeriodo { get; set; }
    public long? IdInstructor { get; set; }
    public long? IdHorarioTaller { get; set; }
    public DateOnly Fecha { get; set; }
    public TimeOnly? HoraInicio { get; set; }
    public TimeOnly? HoraFin { get; set; }
}
