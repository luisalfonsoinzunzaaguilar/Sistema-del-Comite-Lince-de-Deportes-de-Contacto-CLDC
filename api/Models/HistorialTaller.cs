namespace ComiteLince.Api.Models;

public class HistorialTaller
{
    public DateTime CreatedAt { get; set; }
    public decimal HorasRegistradas { get; set; }
    public decimal HorasEmitidas { get; set; }
    public long IdTaller { get; set; }
    public long IdPeriodo { get; set; }
    public long IdEstudiante { get; set; }
}
