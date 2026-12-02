//Guarda los datos del JWT
public class JwtSettings
{
    public string Key { get; set; } = "";        // viene de user-secrets (Jwt:Key)
    public string Issuer { get; set; } = "";
    public string Audience { get; set; } = "";
    public int ExpireMinutes { get; set; } = 60;
}
