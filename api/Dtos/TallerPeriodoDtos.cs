using System.ComponentModel.DataAnnotations;

namespace ComiteLince.Api.Dtos;

public class TallerPeriodoCreateRequest
{
    [Range(1, long.MaxValue)]
    public long IdPeriodo { get; set; }

    [Range(1, long.MaxValue)]
    public long IdTaller { get; set; }

    [Range(1, long.MaxValue)]
    public long IdInstructor { get; set; }
}
