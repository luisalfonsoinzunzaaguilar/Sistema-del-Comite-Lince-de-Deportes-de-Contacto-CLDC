using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Npgsql;

namespace ComiteLince.Api.Infrastructure;

/// <summary>Traduce errores de PostgreSQL (unique, FK, check, enum inválido) a respuestas HTTP legibles.</summary>
public class DatabaseExceptionHandler(ILogger<DatabaseExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not PostgresException pg)
            return false;

        var (status, title) = pg.SqlState switch
        {
            PostgresErrorCodes.UniqueViolation => (StatusCodes.Status409Conflict, "Ya existe un registro con ese valor único."),
            PostgresErrorCodes.ForeignKeyViolation => (StatusCodes.Status409Conflict, "Referencia inválida o el registro está siendo usado por otro."),
            PostgresErrorCodes.CheckViolation => (StatusCodes.Status400BadRequest, "Un valor no cumple una restricción de la base de datos."),
            PostgresErrorCodes.NotNullViolation => (StatusCodes.Status400BadRequest, "Falta un campo obligatorio."),
            PostgresErrorCodes.RaiseException => (StatusCodes.Status400BadRequest, "No se cumple una regla del sistema."),
            PostgresErrorCodes.InvalidTextRepresentation => (StatusCodes.Status400BadRequest, "Valor con formato inválido."),
            _ => (0, string.Empty)
        };

        if (status == 0)
            return false;

        logger.LogWarning(pg, "Error de base de datos {SqlState} en {Path}", pg.SqlState, context.Request.Path);

        context.Response.StatusCode = status;
        await context.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Status = status,
            Title = title,
            Detail = pg.ConstraintName is null ? pg.MessageText : $"{pg.MessageText} (restricción: {pg.ConstraintName})"
        }, cancellationToken);
        return true;
    }
}
