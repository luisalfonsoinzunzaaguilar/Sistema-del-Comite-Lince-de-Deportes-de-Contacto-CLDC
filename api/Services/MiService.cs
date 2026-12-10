using ComiteLince.Api.Dtos;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IMiService
{
    Task<MiResumenResponse?> GetResumenAsync(long idEstudiante);
    Task<PanelResult<MiHorasResponse>> GetHorasAsync(long idEstudiante, long? idTaller);
    Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante, long? idTaller);
}

public class MiService(IMiRepository repository) : IMiService
{
    public async Task<MiResumenResponse?> GetResumenAsync(long idEstudiante)
    {
        var estudiante = await repository.GetEstudianteAsync(idEstudiante);
        if (estudiante is null)
            return null;

        return new MiResumenResponse
        {
            Estudiante = estudiante,
            Talleres = (await repository.GetTalleresVigentesAsync(idEstudiante)).ToList()
        };
    }

    /// <summary>Horas del semestre actual e históricas de un taller (idTaller) o de todos (null), con la fecha de inscripción.</summary>
    public async Task<PanelResult<MiHorasResponse>> GetHorasAsync(long idEstudiante, long? idTaller)
    {
        var fecha = await repository.GetFechaInscripcionAsync(idEstudiante, idTaller);
        if (fecha is null)
            return new(default, 404, "No tienes inscripción en ese taller.");

        return new(new MiHorasResponse
        {
            FechaInscripcion = fecha.Value,
            Semestre = await repository.GetHorasAsync(idEstudiante, idTaller, soloSemestre: true),
            Historico = await repository.GetHorasAsync(idEstudiante, idTaller, soloSemestre: false)
        });
    }

    public Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante, long? idTaller)
        => repository.GetCalendarioAsync(idEstudiante, idTaller);
}
