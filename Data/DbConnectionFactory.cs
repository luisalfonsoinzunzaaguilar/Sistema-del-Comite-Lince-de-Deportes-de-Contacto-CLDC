using Npgsql;

namespace ComiteLince.Api.Data;

public interface IDbConnectionFactory
{
    NpgsqlConnection CreateConnection();
}

public sealed class DbConnectionFactory : IDbConnectionFactory, IDisposable
{
    private readonly NpgsqlDataSource _dataSource;

    public DbConnectionFactory(IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Supabase");
        if (string.IsNullOrWhiteSpace(connectionString) || connectionString.Contains('<'))
        {
            throw new InvalidOperationException(
                "Configura ConnectionStrings:Supabase (appsettings.Development.json o user-secrets) con la cadena de conexión real.");
        }
        _dataSource = NpgsqlDataSource.Create(connectionString);
    }

    public NpgsqlConnection CreateConnection() => _dataSource.CreateConnection();

    public void Dispose() => _dataSource.Dispose();
}
