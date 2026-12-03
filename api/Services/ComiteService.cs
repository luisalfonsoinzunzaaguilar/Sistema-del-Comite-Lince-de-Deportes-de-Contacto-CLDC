using ComiteLince.Api.Dtos;
using ComiteLince.Api.Repositories;

namespace ComiteLince.Api.Services;

public interface IComiteService
{
    Task<ComiteFiltrosResponse> GetFiltrosAsync();
    Task<PanelResult<ComitePanelResponse>> GetPanelAsync(long idTaller, long idPeriodo);
    Task<PanelResult<IEnumerable<ComiteSesionDto>>> GetSesionesAsync(int anio, int mes);
    Task<PanelResult<ComiteSesionDetalleDto>> GetSesionAsync(long idSesion);
}

public class ComiteService(IComiteRepository repository) : IComiteService
{
    public async Task<ComiteFiltrosResponse> GetFiltrosAsync()
    {
        var talleres = repository.GetTalleresAsync();
        var periodos = repository.GetPeriodosAsync();
        var actual = repository.GetPeriodoActualAsync();
        await Task.WhenAll(talleres, periodos, actual);

        return new ComiteFiltrosResponse
        {
            Talleres = talleres.Result.ToList(),
            Periodos = periodos.Result.ToList(),
            IdPeriodoActual = actual.Result
        };
    }

    public async Task<PanelResult<ComitePanelResponse>> GetPanelAsync(long idTaller, long idPeriodo)
    {
        var taller = await repository.GetTallerAsync(idTaller);
        if (taller is null)
            return new(default, 404, "El taller no existe.");

        var periodo = await repository.GetPeriodoAsync(idPeriodo);
        if (periodo is null)
            return new(default, 404, "El periodo no existe.");

        var instructor = repository.GetInstructorAsync(idTaller, idPeriodo);
        var horas = repository.GetHorasAsync(idTaller, idPeriodo);
        var miembros = repository.GetMiembrosAsync(idTaller, idPeriodo);
        var carreras = repository.GetPorCarreraAsync(idTaller, idPeriodo);
        var semestres = repository.GetPorSemestreAsync(idTaller, idPeriodo);
        await Task.WhenAll(instructor, horas, miembros, carreras, semestres);

        return new(new ComitePanelResponse
        {
            Taller = taller,
            Periodo = periodo,
            Instructor = instructor.Result,
            HorasAcumuladas = horas.Result.HorasAcumuladas,
            HorasEmitidas = horas.Result.HorasEmitidas,
            TotalMiembros = miembros.Result.Total,
            MiembrosGanados = miembros.Result.Ganados,
            MiembrosPerdidos = miembros.Result.Perdidos,
            PorCarrera = carreras.Result.ToList(),
            PorSemestre = semestres.Result.ToList()
        });
    }

    public async Task<PanelResult<IEnumerable<ComiteSesionDto>>> GetSesionesAsync(int anio, int mes)
    {
        if (anio is < 2000 or > 2100 || mes is < 1 or > 12)
            return new(default, 400, "Indica un año y un mes válidos.");

        var desde = new DateOnly(anio, mes, 1);
        var hasta = desde.AddMonths(1).AddDays(-1);
        return new(await repository.GetSesionesAsync(desde, hasta));
    }

    public async Task<PanelResult<ComiteSesionDetalleDto>> GetSesionAsync(long idSesion)
    {
        var sesion = await repository.GetSesionAsync(idSesion);
        if (sesion is null)
            return new(default, 404, "La sesión no existe.");

        sesion.Alumnos = (await repository.GetAsistentesAsync(idSesion)).ToList();
        return new(sesion);
    }
}
