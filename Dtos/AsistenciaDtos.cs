using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class AsistenciaCreateRequest
{
    [Range(1, long.MaxValue)]
    public long IdSesion { get; set; }

    [Range(1, long.MaxValue)]
    public long IdEstudiante { get; set; }
}
