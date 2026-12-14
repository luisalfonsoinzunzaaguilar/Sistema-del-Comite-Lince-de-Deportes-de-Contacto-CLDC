using Dapper;
using ComiteLince.Api.Data;
using ComiteLince.Api.Infrastructure;
using ComiteLince.Api.Repositories;
using ComiteLince.Api.Services;

// Dapper: snake_case de PostgreSQL -> PascalCase de C#, y soporte de DateOnly/TimeOnly
DefaultTypeMap.MatchNamesWithUnderscores = true;
SqlMapper.AddTypeHandler(new DateOnlyTypeHandler());
SqlMapper.AddTypeHandler(new TimeOnlyTypeHandler());

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<DatabaseExceptionHandler>();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy =>
    policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

builder.Services.AddSingleton<IDbConnectionFactory, DbConnectionFactory>();

builder.Services.AddScoped<ICarreraRepository, CarreraRepository>();
builder.Services.AddScoped<ICarreraService, CarreraService>();
builder.Services.AddScoped<IEstudianteRepository, EstudianteRepository>();
builder.Services.AddScoped<IEstudianteService, EstudianteService>();
builder.Services.AddScoped<ITallerRepository, TallerRepository>();
builder.Services.AddScoped<ITallerService, TallerService>();
builder.Services.AddScoped<IPeriodoRepository, PeriodoRepository>();
builder.Services.AddScoped<IPeriodoService, PeriodoService>();
builder.Services.AddScoped<IInstructorRepository, InstructorRepository>();
builder.Services.AddScoped<IInstructorService, InstructorService>();
builder.Services.AddScoped<IInscripcionRepository, InscripcionRepository>();
builder.Services.AddScoped<IInscripcionService, InscripcionService>();
builder.Services.AddScoped<IHorarioTallerRepository, HorarioTallerRepository>();
builder.Services.AddScoped<IHorarioTallerService, HorarioTallerService>();
builder.Services.AddScoped<ISesionRepository, SesionRepository>();
builder.Services.AddScoped<ISesionService, SesionService>();
builder.Services.AddScoped<IHistorialTallerRepository, HistorialTallerRepository>();
builder.Services.AddScoped<IHistorialTallerService, HistorialTallerService>();
builder.Services.AddScoped<ITallerPeriodoRepository, TallerPeriodoRepository>();
builder.Services.AddScoped<ITallerPeriodoService, TallerPeriodoService>();
builder.Services.AddScoped<IAsistenciaRepository, AsistenciaRepository>();
builder.Services.AddScoped<IAsistenciaService, AsistenciaService>();
builder.Services.AddScoped<IMiRepository, MiRepository>();
builder.Services.AddScoped<IMiService, MiService>();
builder.Services.AddScoped<IInstructorPanelRepository, InstructorPanelRepository>();
builder.Services.AddScoped<IInstructorPanelService, InstructorPanelService>();
builder.Services.AddScoped<IComiteRepository, ComiteRepository>();
builder.Services.AddScoped<IComiteService, ComiteService>();
builder.Services.AddScoped<IAdminRepository, AdminRepository>();
builder.Services.AddScoped<IAdminService, AdminService>();

// Autenticación JWT (repositorio, servicios, validación del token y botón Authorize de Swagger)
builder.Services.AddJwtAuth(builder.Configuration);
builder.Services.AddSwaggerJwt();

var app = builder.Build();

app.UseExceptionHandler();
app.UseSwagger();
app.UseSwaggerUI();
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription().AllowAnonymous();
app.MapControllers();

// Detiene el arranque si algún endpoint quedó sin [Authorize(Roles = ...)] ni [AllowAnonymous]
app.EnsureAllEndpointsRoleProtected();

app.Run();