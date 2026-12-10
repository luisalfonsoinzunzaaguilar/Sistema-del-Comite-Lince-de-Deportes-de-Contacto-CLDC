using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

// ---------- Respuestas de GET /api/instructor/* ----------

public class PanelInstructorDto
{
    public string Nombre { get; set; } = string.Empty;
    public string? Numero { get; set; }
}

public class PanelTallerDto
{
    public long IdTaller { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public int Alumnos { get; set; }
}

public class InstructorResumenResponse
{
    public PanelInstructorDto Instructor { get; set; } = new();
    public List<PanelTallerDto> Talleres { get; set; } = [];
}

public class PanelSesionDto
{
    public long IdSesion { get; set; }
    public long IdTaller { get; set; }
    public string Taller { get; set; } = string.Empty;
    public DateOnly Fecha { get; set; }
    public TimeOnly? HoraInicio { get; set; }
    public TimeOnly? HoraFin { get; set; }
    public long? IdHorarioTaller { get; set; }
    public long? IdInstructor { get; set; }
    public string? Instructor { get; set; }

    /// <summary>Alumnos con asistencia registrada.</summary>
    public int Asistentes { get; set; }

    /// <summary>Alumnos inscritos en el taller en la fecha de la sesión.</summary>
    public int Inscritos { get; set; }
}

/// <summary>
/// El instructor solo maneja dos cifras: lo que falta por emitir y lo ya emitido.
/// (La suma bruta de las sesiones asistidas es interna y no se expone.)
/// </summary>
public class PanelHorasDto
{
    /// <summary>Horas que el instructor ya incluyó en constancia (Historial_Taller.horas_emitidas).</summary>
    public decimal Emitidas { get; set; }

    /// <summary>Duración de las sesiones asistidas − emitidas (mínimo 0): lo que falta por emitir.</summary>
    public decimal Pendientes { get; set; }
}

public class PanelAlumnoDto
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
    public string Carrera { get; set; } = string.Empty;
    public DateOnly FechaInscripcion { get; set; }
    public PanelHorasDto HorasSemestre { get; set; } = new();
    public PanelHorasDto HorasHistorico { get; set; } = new();
}

/// <summary>Fila plana que devuelve la consulta; el servicio la convierte en <see cref="PanelAlumnoDto"/>.</summary>
public class PanelAlumnoRow
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
    public string Carrera { get; set; } = string.Empty;
    public DateOnly FechaInscripcion { get; set; }
    public decimal AcumuladasSemestre { get; set; }
    public decimal EmitidasSemestre { get; set; }
    public decimal AcumuladasHistorico { get; set; }
    public decimal EmitidasHistorico { get; set; }
}

public class PanelAsistenciaDto
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public bool Asistio { get; set; }
}

public class PanelEstudianteDto
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
}

// ---------- Cuerpos de POST / PUT ----------

public class PanelSesionRequest
{
    public DateOnly Fecha { get; set; }

    /// <summary>Horario semanal del taller; si es null, usa HoraInicio/HoraFin propias.</summary>
    public long? IdHorarioTaller { get; set; }

    public TimeOnly? HoraInicio { get; set; }

    public TimeOnly? HoraFin { get; set; }

    /// <summary>Quien imparte la sesión; si es null, el instructor autenticado.</summary>
    public long? IdInstructor { get; set; }
}

public class PanelAsistenciaRequest
{
    [Range(1, long.MaxValue)]
    public long IdEstudiante { get; set; }

    public bool Asistio { get; set; }
}

public class PanelAltaAlumnoRequest
{
    [Range(1, long.MaxValue)]
    public long IdEstudiante { get; set; }
}

public class PanelCarreraDto
{
    public long IdCarrera { get; set; }
    public string Nombre { get; set; } = string.Empty;
}

/// <summary>Resultado de pasar horas pendientes a emitidas.</summary>
public class PanelEmitirResultDto
{
    /// <summary>Total de horas que se pasaron a emitidas en esta operación.</summary>
    public decimal HorasEmitidas { get; set; }

    /// <summary>Alumnos a los que se les emitieron horas.</summary>
    public int Alumnos { get; set; }
}

/// <summary>Crea un estudiante desde cero (con su cuenta) e inscribe en el taller del instructor.</summary>
public class PanelNuevoAlumnoRequest
{
    [Required]
    [StringLength(150, MinimumLength = 3)]
    public string Nombre { get; set; } = string.Empty;

    [Required]
    [RegularExpression(@"^[0-9]{8}$", ErrorMessage = "La matrícula debe tener exactamente 8 dígitos.")]
    public string Matricula { get; set; } = string.Empty;

    [Range(1, long.MaxValue)]
    public long IdCarrera { get; set; }

    [Required]
    [AllowedValues("1ero", "2ndo", "3ero", "4to", "5to", "6to", "7mo", "8vo", "Postgrado")]
    public string Semestre { get; set; } = string.Empty;

    /// <summary>Contraseña inicial de la cuenta; el login del estudiante es su matrícula.</summary>
    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;
}
