using System.Text.Json.Serialization;
using FleetMaintenanceHub.Application.Interfaces;
using FleetMaintenanceHub.Application.Services;
using FleetMaintenanceHub.Infrastructure.Repositories;
using FleetMaintenanceHub.Web.Endpoints;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader());
});

// Singletons preserve in-memory state across requests
builder.Services.AddSingleton<IVehicleRepository, InMemoryVehicleRepository>();
builder.Services.AddSingleton<IWorkOrderRepository, InMemoryWorkOrderRepository>();
builder.Services.AddScoped<VehicleService>();
builder.Services.AddScoped<WorkOrderService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseCors();
app.UseHttpsRedirection();

app.MapVehicleEndpoints();
app.MapWorkOrderEndpoints();

app.Run();
