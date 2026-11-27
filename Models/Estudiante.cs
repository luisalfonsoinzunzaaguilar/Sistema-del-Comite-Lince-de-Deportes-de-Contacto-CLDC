namespace ComiteLince.Api.Models;

public class Estudiante
{
    public DateTime CreatedAt { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public long IdEstudiante { get; set; }
    public long IdCarrera { get; set; }
    public string Semestre { get; set; } = string.Empty;
}
