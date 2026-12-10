namespace ComiteLince.Api.Dtos;

// ---------- Respuestas de GET /api/comite/* ----------

public class ComiteTallerDto
{
    public long IdTaller { get; set; }
    public string Nombre { get; set; } = string.Empty;
}

public class ComitePeriodoDto
{
    public long IdPeriodo { get; set; }
    public DateOnly FechaInicio { get; set; }
    public DateOnly FechaFin { get; set; }
    public bool Activo { get; set; }
}

/// <summary>Opciones de los filtros del panel. IdPeriodoActual = periodo activo con fecha_inicio más reciente.</summary>
public class ComiteFiltrosResponse
{
    public List<ComiteTallerDto> Talleres { get; set; } = [];
    public List<ComitePeriodoDto> Periodos { get; set; } = [];
    public long? IdPeriodoActual { get; set; }
}

/// <summary>Una barra de las gráficas de distribución (carrera o semestre).</summary>
public class ComiteBarraDto
{
    public string Etiqueta { get; set; } = string.Empty;
    public int Cantidad { get; set; }
}

public class ComitePanelResponse
{
    public ComiteTallerDto Taller { get; set; } = new();
    public ComitePeriodoDto Periodo { get; set; } = new();

    /// <summary>Instructor(es) del taller en ese periodo (Taller_Periodo); null si no hay asignado.</summary>
    public string? Instructor { get; set; }

    /// <summary>Suma de las horas pendientes de emitir de cada alumno: asistidas − emitidas (mínimo 0 por alumno).</summary>
    public decimal HorasAcumuladas { get; set; }

    /// <summary>Suma de Historial_Taller.horas_emitidas del taller en el periodo.</summary>
    public decimal HorasEmitidas { get; set; }

    /// <summary>Miembros del taller al cierre del periodo (o a hoy, si el periodo sigue en curso).</summary>
    public int TotalMiembros { get; set; }

    /// <summary>Alumnos con una inscripción que comenzó dentro del periodo.</summary>
    public int MiembrosGanados { get; set; }

    /// <summary>Alumnos cuya inscripción terminó (baja) dentro del periodo.</summary>
    public int MiembrosPerdidos { get; set; }

    public List<ComiteBarraDto> PorCarrera { get; set; } = [];
    public List<ComiteBarraDto> PorSemestre { get; set; } = [];
}

public class ComiteSesionDto
{
    public long IdSesion { get; set; }
    public long IdTaller { get; set; }
    public string Taller { get; set; } = string.Empty;
    public DateOnly Fecha { get; set; }
    public TimeOnly? HoraInicio { get; set; }
    public TimeOnly? HoraFin { get; set; }
    public string? Instructor { get; set; }

    /// <summary>Alumnos con asistencia registrada.</summary>
    public int Asistentes { get; set; }
}

public class ComiteAlumnoDto
{
    public long IdEstudiante { get; set; }
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
    public string Carrera { get; set; } = string.Empty;
}

public class ComiteSesionDetalleDto : ComiteSesionDto
{
    public string? InstructorNumero { get; set; }

    /// <summary>Duración de la sesión en horas (la misma que suma a cada asistente).</summary>
    public decimal? DuracionHoras { get; set; }

    /// <summary>Alumnos que asistieron.</summary>
    public List<ComiteAlumnoDto> Alumnos { get; set; } = [];
}

// ---------- Filas planas de las consultas ----------

public class ComiteHorasRow
{
    public decimal HorasAcumuladas { get; set; }
    public decimal HorasEmitidas { get; set; }
}

public class ComiteMiembrosRow
{
    public int Total { get; set; }
    public int Ganados { get; set; }
    public int Perdidos { get; set; }
}
