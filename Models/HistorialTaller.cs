namespace ComiteLince.Api.Models;

public class HistorialTaller
{
    public DateTime CreatedAt { get; set; }
    public short HorasRegistradas { get; set; }
    public short HorasEmitidas { get; set; }
    public long IdTaller { get; set; }
    public long IdPeriodo { get; set; }
    public long IdEstudiante { get; set; }
}
