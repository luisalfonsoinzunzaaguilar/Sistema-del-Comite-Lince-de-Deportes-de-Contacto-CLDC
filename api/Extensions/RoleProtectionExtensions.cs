using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc.Controllers;

public static class RoleProtectionExtensions
{
    /// <summary>
    /// Red de seguridad: al arrancar revisa todas las acciones de los controladores y detiene la API si alguna
    /// no declara [Authorize(Roles = "...")] ni [AllowAnonymous]. Así un endpoint nuevo nunca queda abierto a
    /// "cualquier usuario con sesión" por olvido. Llamar después de MapControllers().
    /// </summary>
    public static void EnsureAllEndpointsRoleProtected(this WebApplication app)
    {
        var sinRol = app.Services.GetRequiredService<EndpointDataSource>().Endpoints
            .Where(e => e.Metadata.GetMetadata<ControllerActionDescriptor>() is not null)
            .Where(e => e.Metadata.GetMetadata<IAllowAnonymous>() is null)
            .Where(e => !e.Metadata.GetOrderedMetadata<IAuthorizeData>()
                .Any(a => !string.IsNullOrWhiteSpace(a.Roles)))
            .Select(e => e.DisplayName)
            .ToList();

        if (sinRol.Count > 0)
            throw new InvalidOperationException(
                "Endpoints sin [Authorize(Roles = ...)] ni [AllowAnonymous]:" + Environment.NewLine
                + string.Join(Environment.NewLine, sinRol));
    }
}
