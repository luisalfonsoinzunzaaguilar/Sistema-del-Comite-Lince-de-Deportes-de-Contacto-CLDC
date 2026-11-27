using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class InstructorRequest
{
    [RegularExpression(@"^\+[1-9]\d{1,14}$", ErrorMessage = "Formato internacional, por ejemplo +526671234567.")]
    public string? Numero { get; set; }

    [Required]
    public string Nombre { get; set; } = string.Empty;

    public bool Activo { get; set; }
}
