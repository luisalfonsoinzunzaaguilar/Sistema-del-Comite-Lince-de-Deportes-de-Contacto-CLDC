namespace ComiteLince.Api.Dtos;

public class MiEstudianteDto
{
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
    public string Carrera { get; set; } = string.Empty;

    /// <summary>La inscripción más antigua del estudiante entre todos sus talleres (vigentes o no).</summary>
    public DateOnly? FechaInscripcion { get; set; }
}

public class MiTallerDto
{
    public long IdTaller { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string? Instructor { get; set; }
    public DateOnly FechaInscripcion { get; set; }
}

public class MiHorasDto
{
    /// <summary>Duración de las sesiones asistidas menos las horas ya emitidas (lo que aún no se emite).</summary>
    public decimal Acumuladas { get; set; }

    /// <summary>Horas emitidas que el estudiante todavía no registra: emitidas − registradas.</summary>
    public decimal PendientesRegistrar { get; set; }

    public decimal Registradas { get; set; }
}

public class MiResumenResponse
{
    public MiEstudianteDto Estudiante { get; set; } = new();
    public List<MiTallerDto> Talleres { get; set; } = [];
}

/// <summary>Horas de un taller (o de todos, si no se indica) y fecha de inscripción correspondiente.</summary>
public class MiHorasResponse
{
    /// <summary>Del taller indicado: su inscripción más antigua. Sin taller: la más antigua de todas.</summary>
    public DateOnly FechaInscripcion { get; set; }
    public MiHorasDto Semestre { get; set; } = new();
    public MiHorasDto Historico { get; set; } = new();
}

public class MiSesionDto
{
    public long IdSesion { get; set; }
    public long IdTaller { get; set; }
    public string Taller { get; set; } = string.Empty;
    public DateOnly Fecha { get; set; }
    public TimeOnly? HoraInicio { get; set; }
    public TimeOnly? HoraFin { get; set; }

    /// <summary>true = asistió, false = faltó, null = la sesión aún no ocurre.</summary>
    public bool? Asistio { get; set; }
}
