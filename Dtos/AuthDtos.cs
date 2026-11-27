using System.ComponentModel.DataAnnotations;

// En el login NO se validan reglas de formato, solo que los campos no vengan vacíos.
public record LoginRequest(
    [Required] string Login,
    [Required] string Password);

public record LoginResponse(
    string Token,
    DateTime Expira,
    int IdUsuario,
    string Rol,
    int? IdEstudiante,
    int? IdInstructor);
