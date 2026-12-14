/// <summary>Valores del claim "rol" (columna usuario.rol). Se usan en [Authorize(Roles = ...)].</summary>
public static class Roles
{
    public const string Administrador = "administrador";
    public const string Comite = "comite";
    public const string Instructor = "instructor";
    public const string Estudiante = "estudiante";

    /// <summary>Todos los roles válidos para una cuenta.</summary>
    public static readonly string[] Todos = [Administrador, Comite, Instructor, Estudiante];
}
