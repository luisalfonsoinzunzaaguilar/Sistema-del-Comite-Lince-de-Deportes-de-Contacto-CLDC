using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class HistorialTallerCreateRequest
{
    [Range(0, short.MaxValue)]
    public short HorasRegistradas { get; set; }

    [Range(0, short.MaxValue)]
    public short HorasEmitidas { get; set; }

    [Range(1, long.MaxValue)]
    public long IdTaller { get; set; }

    [Range(1, long.MaxValue)]
    public long IdPeriodo { get; set; }

    [Range(1, long.MaxValue)]
    public long IdEstudiante { get; set; }
}

public class HistorialTallerUpdateRequest
{
    [Range(0, short.MaxValue)]
    public short HorasRegistradas { get; set; }

    [Range(0, short.MaxValue)]
    public short HorasEmitidas { get; set; }
}
