using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class CarreraRequest
{
    [Required]
    public string Nombre { get; set; } = string.Empty;

    public bool Activo { get; set; }
}
