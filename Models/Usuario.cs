public class Usuario
{
    public int IdUsuario { get; set; }
    public string Login { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Rol { get; set; } = "";
    public int? IdEstudiante { get; set; }
    public int? IdInstructor { get; set; }
    public bool Activo { get; set; }
}
