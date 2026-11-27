using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

public interface IJwtService
{
    (string Token, DateTime Expira) Generar(Usuario usuario);
}

public class JwtService : IJwtService
{
    private readonly JwtSettings _settings;

    public JwtService(IOptions<JwtSettings> settings) => _settings = settings.Value;

    public (string Token, DateTime Expira) Generar(Usuario usuario)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, usuario.IdUsuario.ToString()),
            new("rol", usuario.Rol)
        };

        if (usuario.IdEstudiante is int idEstudiante)
            claims.Add(new Claim("id_estudiante", idEstudiante.ToString()));

        if (usuario.IdInstructor is int idInstructor)
            claims.Add(new Claim("id_instructor", idInstructor.ToString()));

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Key));
        var expira = DateTime.UtcNow.AddMinutes(_settings.ExpireMinutes);

        var descriptor = new SecurityTokenDescriptor
        {
            Issuer = _settings.Issuer,
            Audience = _settings.Audience,
            Subject = new ClaimsIdentity(claims),
            Expires = expira,
            SigningCredentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        };

        var token = new JsonWebTokenHandler().CreateToken(descriptor);
        return (token, expira);
    }
}
