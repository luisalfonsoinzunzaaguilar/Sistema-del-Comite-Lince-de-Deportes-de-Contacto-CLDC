namespace ComiteLince.Api.Models;

public class Instructor
{
    public long IdInstructor { get; set; }
    public string? Numero { get; set; }
    public DateTime CreatedAt { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public bool Activo { get; set; }
}
