namespace ComiteLince.Api.Dtos;

public class MiEstudianteDto
{
    public string Nombre { get; set; } = string.Empty;
    public string Matricula { get; set; } = string.Empty;
    public string Semestre { get; set; } = string.Empty;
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
    public int Emitidas { get; set; }
    public int Registradas { get; set; }
}

public class MiResumenResponse
{
    public MiEstudianteDto Estudiante { get; set; } = new();
    public List<MiTallerDto> Talleres { get; set; } = [];
    public MiHorasDto HorasSemestre { get; set; } = new();
    public MiHorasDto HorasHistorico { get; set; } = new();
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
