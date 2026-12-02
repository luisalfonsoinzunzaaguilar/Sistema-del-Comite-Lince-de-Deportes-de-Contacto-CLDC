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

public class PanelHorasDto
{
    /// <summary>Duración de las sesiones a las que asistió.</summary>
    public decimal Acumuladas { get; set; }

    /// <summary>Horas que el instructor ya incluyó en constancia (Historial_Taller.horas_emitidas).</summary>
    public int Emitidas { get; set; }

    /// <summary>Acumuladas − emitidas (mínimo 0): lo que falta por emitir.</summary>
    public decimal Pendientes { get; set; }
}

public class PanelAlumnoDto
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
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
    public DateOnly FechaInscripcion { get; set; }
    public decimal AcumuladasSemestre { get; set; }
    public int EmitidasSemestre { get; set; }
    public decimal AcumuladasHistorico { get; set; }
    public int EmitidasHistorico { get; set; }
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
