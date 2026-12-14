using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

// ----- Resumen -----

public class AdminUsuariosRolDto
{
    public string Rol { get; set; } = string.Empty;
    public int Total { get; set; }
    public int Activos { get; set; }
}

public class AdminConteosDto
{
    public int Estudiantes { get; set; }
    public int Instructores { get; set; }
    public int Talleres { get; set; }
    public int Carreras { get; set; }
}

public class AdminResumenResponse
{
    public int UsuariosTotal { get; set; }
    public int UsuariosActivos { get; set; }
    public IEnumerable<AdminUsuariosRolDto> PorRol { get; set; } = [];
    public AdminConteosDto Registros { get; set; } = new();
}

// ----- Usuarios (cuentas de acceso) -----

public class UsuarioAdminDto
{
    public int IdUsuario { get; set; }
    public string Login { get; set; } = string.Empty;
    public string Rol { get; set; } = string.Empty;
    public long? IdEstudiante { get; set; }
    public long? IdInstructor { get; set; }
    public bool Activo { get; set; }

    /// <summary>Nombre del estudiante o instructor vinculado (null en administrador y comité).</summary>
    public string? Nombre { get; set; }
}

public class UsuarioAdminUpdateRequest
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public string Login { get; set; } = string.Empty;

    /// <summary>administrador, comite, instructor o estudiante.</summary>
    [Required]
    public string Rol { get; set; } = string.Empty;

    /// <summary>Obligatorio solo en el rol estudiante.</summary>
    public long? IdEstudiante { get; set; }

    /// <summary>Obligatorio solo en el rol instructor.</summary>
    public long? IdInstructor { get; set; }

    public bool Activo { get; set; } = true;
}

public class UsuarioAdminCreateRequest : UsuarioAdminUpdateRequest
{
    [Required]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "La contraseña debe tener al menos 8 caracteres.")]
    public string Password { get; set; } = string.Empty;
}

public class UsuarioPasswordRequest
{
    [Required]
    [StringLength(100, MinimumLength = 8, ErrorMessage = "La contraseña debe tener al menos 8 caracteres.")]
    public string Password { get; set; } = string.Empty;
}
