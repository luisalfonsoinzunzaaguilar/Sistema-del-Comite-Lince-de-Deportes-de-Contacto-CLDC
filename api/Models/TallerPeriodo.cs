namespace ComiteLince.Api.Models;

public class TallerPeriodo
{
    public long IdPeriodo { get; set; }
    public long IdTaller { get; set; }
    public long IdInstructor { get; set; }
    public DateTime CreatedAt { get; set; }
}
