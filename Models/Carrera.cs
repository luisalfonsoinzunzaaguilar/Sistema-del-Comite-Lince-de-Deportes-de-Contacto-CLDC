namespace ComiteLince.Api.Models;

public class Carrera
{
    public long IdCarrera { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool Activo { get; set; }
}
