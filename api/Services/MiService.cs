using ComiteLince.Api.Dtos;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IMiService
{
    Task<MiResumenResponse?> GetResumenAsync(long idEstudiante);
    Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante);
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
            Talleres = (await repository.GetTalleresVigentesAsync(idEstudiante)).ToList(),
            HorasSemestre = await repository.GetHorasSemestreAsync(idEstudiante),
            HorasHistorico = await repository.GetHorasHistoricoAsync(idEstudiante)
        };
    }

    public Task<IEnumerable<MiSesionDto>> GetCalendarioAsync(long idEstudiante)
        => repository.GetCalendarioAsync(idEstudiante);
}
