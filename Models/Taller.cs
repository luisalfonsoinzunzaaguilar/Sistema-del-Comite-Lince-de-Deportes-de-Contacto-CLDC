namespace ComiteLince.Api.Models;

public class Taller
{
    public long IdTaller { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool Activo { get; set; }
}
