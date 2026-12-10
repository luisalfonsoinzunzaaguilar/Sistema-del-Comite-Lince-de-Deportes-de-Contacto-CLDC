using ComiteLince.Api.Dtos;
using ComiteLince.Api.Models;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

/// <summary>Resultado de una operación del panel: valor o (estado HTTP + mensaje).</summary>
public record PanelResult<T>(T? Value, int Status = 200, string? Message = null)
{
    public bool Ok => Status is >= 200 and < 300;
}

public interface IInstructorPanelService
{
    Task<PanelResult<InstructorResumenResponse>> GetResumenAsync(long idInstructor);
    Task<PanelResult<IEnumerable<PanelSesionDto>>> GetSesionesAsync(long idInstructor, long? idTaller, bool soloMias);
    Task<PanelResult<IEnumerable<PanelAlumnoDto>>> GetAlumnosAsync(long idInstructor, long idTaller);
    Task<PanelResult<IEnumerable<PanelEstudianteDto>>> BuscarEstudiantesAsync(long idInstructor, long idTaller, string? q);
    Task<PanelResult<IEnumerable<Instructor>>> GetInstructoresAsync(long idInstructor, long idTaller);
    Task<PanelResult<IEnumerable<HorarioTaller>>> GetHorariosAsync(long idInstructor, long idTaller);
    Task<PanelResult<PanelSesionDto>> CreateSesionAsync(long idInstructor, long idTaller, PanelSesionRequest request);
    Task<PanelResult<PanelSesionDto>> UpdateSesionAsync(long idInstructor, long idSesion, PanelSesionRequest request);
    Task<PanelResult<object>> DeleteSesionAsync(long idInstructor, long idSesion);
    Task<PanelResult<IEnumerable<PanelAsistenciaDto>>> GetAsistenciaAsync(long idInstructor, long idSesion);
    Task<PanelResult<object>> SetAsistenciaAsync(long idInstructor, long idSesion, PanelAsistenciaRequest request);
    Task<PanelResult<object>> AltaAlumnoAsync(long idInstructor, long idTaller, PanelAltaAlumnoRequest request);
    Task<PanelResult<object>> BajaAlumnoAsync(long idInstructor, long idTaller, long idEstudiante);
    Task<PanelResult<PanelEmitirResultDto>> EmitirHorasAsync(long idInstructor, long idTaller, long? idEstudiante);
    Task<PanelResult<IEnumerable<PanelCarreraDto>>> GetCarrerasAsync();
    Task<PanelResult<object>> CrearAlumnoNuevoAsync(long idInstructor, long idTaller, PanelNuevoAlumnoRequest request);
}

public class InstructorPanelService(
    IInstructorPanelRepository repository,
    IInstructorRepository instructores,
    IHorarioTallerRepository horarios,
    ISesionRepository sesiones) : IInstructorPanelService
{
    private static PanelResult<T> Prohibido<T>() => new(default, 403, "No impartes ese taller.");
    private static PanelResult<T> NoEncontrado<T>(string msg) => new(default, 404, msg);
    private static PanelResult<T> Invalido<T>(int status, string msg) => new(default, status, msg);

    public async Task<PanelResult<InstructorResumenResponse>> GetResumenAsync(long idInstructor)
    {
        var instructor = await repository.GetInstructorAsync(idInstructor);
        if (instructor is null)
            return Invalido<InstructorResumenResponse>(403, "Tu cuenta de instructor no está activa.");

        return new(new InstructorResumenResponse
        {
            Instructor = instructor,
            Talleres = (await repository.GetTalleresAsync(idInstructor)).ToList()
        });
    }

    public async Task<PanelResult<IEnumerable<PanelSesionDto>>> GetSesionesAsync(long idInstructor, long? idTaller, bool soloMias)
    {
        if (idTaller is long t && !await repository.ImparteTallerAsync(idInstructor, t))
            return Prohibido<IEnumerable<PanelSesionDto>>();

        return new(await repository.GetSesionesAsync(idInstructor, idTaller, soloMias));
    }

    public async Task<PanelResult<IEnumerable<PanelAlumnoDto>>> GetAlumnosAsync(long idInstructor, long idTaller)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<IEnumerable<PanelAlumnoDto>>();

        var rows = await repository.GetAlumnosAsync(idTaller);
        var alumnos = rows.Select(r => new PanelAlumnoDto
        {
            IdEstudiante = r.IdEstudiante,
            Nombre = r.Nombre,
            Matricula = r.Matricula,
            Semestre = r.Semestre,
            Carrera = r.Carrera,
            FechaInscripcion = r.FechaInscripcion,
            HorasSemestre = ToHoras(r.AcumuladasSemestre, r.EmitidasSemestre),
            HorasHistorico = ToHoras(r.AcumuladasHistorico, r.EmitidasHistorico)
        });
        return new(alumnos);
    }

    // pendientes de emitir = sesiones asistidas − emitidas, nunca negativo. La suma bruta no se expone.
    private static PanelHorasDto ToHoras(decimal acumuladas, decimal emitidas) => new()
    {
        Emitidas = emitidas,
        Pendientes = Math.Max(acumuladas - emitidas, 0)
    };

    public async Task<PanelResult<IEnumerable<PanelEstudianteDto>>> BuscarEstudiantesAsync(long idInstructor, long idTaller, string? q)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<IEnumerable<PanelEstudianteDto>>();

        return new(await repository.BuscarEstudiantesAsync(idTaller, q));
    }

    public async Task<PanelResult<IEnumerable<Instructor>>> GetInstructoresAsync(long idInstructor, long idTaller)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<IEnumerable<Instructor>>();

        // Solo instructores habilitados (Instructor_Taller.activo e Instructor.activo)
        return new(await instructores.GetByTallerAsync(idTaller));
    }

    public async Task<PanelResult<IEnumerable<HorarioTaller>>> GetHorariosAsync(long idInstructor, long idTaller)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<IEnumerable<HorarioTaller>>();

        return new(await horarios.GetByTallerAsync(idTaller));
    }

    public async Task<PanelResult<PanelSesionDto>> CreateSesionAsync(long idInstructor, long idTaller, PanelSesionRequest request)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<PanelSesionDto>();

        var error = ValidarHorario(request);
        if (error is not null)
            return Invalido<PanelSesionDto>(400, error);

        var idPeriodo = await repository.GetPeriodoActualAsync();
        if (idPeriodo is null)
            return Invalido<PanelSesionDto>(409, "No hay un periodo activo para programar sesiones.");

        // El trigger validar_sesion valida fecha dentro del periodo, horario del mismo taller e instructor habilitado.
        var creada = await sesiones.CreateAsync(ToSesionRequest(request, idTaller, idPeriodo.Value, request.IdInstructor ?? idInstructor));
        return new(await repository.GetSesionAsync(creada.IdSesion), 201);
    }

    public async Task<PanelResult<PanelSesionDto>> UpdateSesionAsync(long idInstructor, long idSesion, PanelSesionRequest request)
    {
        var actual = await sesiones.GetByIdAsync(idSesion);
        if (actual is null)
            return NoEncontrado<PanelSesionDto>("La sesión no existe.");
        if (!await repository.ImparteTallerAsync(idInstructor, actual.IdTaller))
            return Prohibido<PanelSesionDto>();

        var error = ValidarHorario(request);
        if (error is not null)
            return Invalido<PanelSesionDto>(400, error);

        // Se conserva taller y periodo; solo cambian fecha, horario e instructor.
        var instructorSesion = request.IdInstructor ?? actual.IdInstructor ?? idInstructor;
        await sesiones.UpdateAsync(idSesion, ToSesionRequest(request, actual.IdTaller, actual.IdPeriodo, instructorSesion));
        return new(await repository.GetSesionAsync(idSesion));
    }

    public async Task<PanelResult<object>> DeleteSesionAsync(long idInstructor, long idSesion)
    {
        var actual = await sesiones.GetByIdAsync(idSesion);
        if (actual is null)
            return NoEncontrado<object>("La sesión no existe.");
        if (!await repository.ImparteTallerAsync(idInstructor, actual.IdTaller))
            return Prohibido<object>();

        // Una sesión con asistencias afecta horas acumuladas: primero hay que quitar esas asistencias.
        if (await repository.CountAsistenciasAsync(idSesion) > 0)
            return Invalido<object>(409, "La sesión ya tiene asistencias registradas. Quita las asistencias antes de eliminarla.");

        await sesiones.DeleteAsync(idSesion);
        return new(null, 204);
    }

    public async Task<PanelResult<IEnumerable<PanelAsistenciaDto>>> GetAsistenciaAsync(long idInstructor, long idSesion)
    {
        var sesion = await repository.GetSesionAsync(idSesion);
        if (sesion is null)
            return NoEncontrado<IEnumerable<PanelAsistenciaDto>>("La sesión no existe.");
        if (!await repository.ImparteTallerAsync(idInstructor, sesion.IdTaller))
            return Prohibido<IEnumerable<PanelAsistenciaDto>>();

        return new(await repository.GetAsistenciaAsync(idSesion));
    }

    public async Task<PanelResult<object>> SetAsistenciaAsync(long idInstructor, long idSesion, PanelAsistenciaRequest request)
    {
        var sesion = await repository.GetSesionAsync(idSesion);
        if (sesion is null)
            return NoEncontrado<object>("La sesión no existe.");
        if (!await repository.ImparteTallerAsync(idInstructor, sesion.IdTaller))
            return Prohibido<object>();

        if (request.Asistio && sesion.Fecha > HoyCuliacan())
            return Invalido<object>(400, "No se puede registrar asistencia en una sesión futura.");

        if (request.Asistio && !await repository.InscritoEnFechaAsync(sesion.IdTaller, request.IdEstudiante, sesion.Fecha))
            return Invalido<object>(400, "El alumno no estaba inscrito en el taller en la fecha de la sesión.");

        await repository.SetAsistenciaAsync(idSesion, request.IdEstudiante, request.Asistio);
        return new(null, 204);
    }

    public async Task<PanelResult<object>> AltaAlumnoAsync(long idInstructor, long idTaller, PanelAltaAlumnoRequest request)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<object>();
        if (!await repository.EstudianteExisteAsync(request.IdEstudiante))
            return NoEncontrado<object>("El estudiante no está registrado.");

        return await repository.AltaAlumnoAsync(idTaller, request.IdEstudiante)
            ? new(null, 204)
            : Invalido<object>(409, "El alumno ya está inscrito en este taller.");
    }

    public async Task<PanelResult<object>> BajaAlumnoAsync(long idInstructor, long idTaller, long idEstudiante)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<object>();

        return await repository.BajaAlumnoAsync(idTaller, idEstudiante)
            ? new(null, 204)
            : NoEncontrado<object>("El alumno no tiene una inscripción vigente en este taller.");
    }

    /// <summary>Pasa a emitidas las horas pendientes de un alumno o, sin idEstudiante, de todos los inscritos del taller.</summary>
    public async Task<PanelResult<PanelEmitirResultDto>> EmitirHorasAsync(long idInstructor, long idTaller, long? idEstudiante)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<PanelEmitirResultDto>();

        return new(await repository.EmitirAsync(idTaller, idEstudiante));
    }

    public async Task<PanelResult<IEnumerable<PanelCarreraDto>>> GetCarrerasAsync()
        => new(await repository.GetCarrerasAsync());

    public async Task<PanelResult<object>> CrearAlumnoNuevoAsync(long idInstructor, long idTaller, PanelNuevoAlumnoRequest request)
    {
        if (!await repository.ImparteTallerAsync(idInstructor, idTaller))
            return Prohibido<object>();

        request.Nombre = request.Nombre.Trim();
        request.Matricula = request.Matricula.Trim();

        if (!await repository.CarreraExisteAsync(request.IdCarrera))
            return Invalido<object>(400, "La carrera elegida no existe.");
        if (await repository.MatriculaExisteAsync(request.Matricula))
            return Invalido<object>(409, "Ya existe un estudiante con esa matrícula. Usa \"Alta de alumno existente\".");

        var hash = BCrypt.Net.BCrypt.HashPassword(request.Password);
        await repository.CrearAlumnoNuevoAsync(idTaller, request, hash);
        return new(null, 201);
    }

    private static DateOnly HoyCuliacan()
    {
        var tz = TimeZoneInfo.FindSystemTimeZoneById("America/Mazatlan");
        return DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz));
    }

    private static string? ValidarHorario(PanelSesionRequest r)
    {
        if ((r.HoraInicio is null) != (r.HoraFin is null))
            return "Indica hora de inicio y de fin, o ninguna de las dos.";
        if (r.HoraInicio is TimeOnly i && r.HoraFin is TimeOnly f && f <= i)
            return "La hora de fin debe ser posterior a la de inicio.";
        if (r.HoraInicio is null && r.IdHorarioTaller is null)
            return "Elige un horario del taller o escribe hora de inicio y de fin.";
        return null;
    }

    private static SesionRequest ToSesionRequest(PanelSesionRequest r, long idTaller, long idPeriodo, long idInstructor) => new()
    {
        IdTaller = idTaller,
        IdPeriodo = idPeriodo,
        IdInstructor = idInstructor,
        IdHorarioTaller = r.IdHorarioTaller,
        Fecha = r.Fecha,
        HoraInicio = r.HoraInicio,
        HoraFin = r.HoraFin
    };
}
