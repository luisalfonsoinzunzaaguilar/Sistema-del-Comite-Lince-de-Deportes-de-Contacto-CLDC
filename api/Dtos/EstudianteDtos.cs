using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class EstudianteRequest
{
    [Required]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^[0-9]{8}$", ErrorMessage = "La matrícula debe tener exactamente 8 dígitos.")]
    public string Matricula { get; set; } = string.Empty;

    [Range(1, long.MaxValue)]
    public long IdCarrera { get; set; }

    [Required]
    [AllowedValues("1ero", "2ndo", "3ero", "4to", "5to", "6to", "7mo", "8vo", "Postgrado")]
    public string Semestre { get; set; } = string.Empty;
}
