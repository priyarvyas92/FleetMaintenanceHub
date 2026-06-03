using FleetMaintenanceHub.Application.DTOs;
using FleetMaintenanceHub.Application.Services;

namespace FleetMaintenanceHub.Web.Endpoints;

public static class VehicleEndpoints
{
    public static void MapVehicleEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/vehicles", (VehicleService svc) =>
            Results.Ok(svc.GetAll()));

        app.MapGet("/vehicles/{id:guid}", (Guid id, VehicleService svc) =>
        {
            var v = svc.GetById(id);
            return v is null ? Results.NotFound() : Results.Ok(v);
        });

        app.MapPost("/vehicles", (VehicleRequest req, VehicleService svc) =>
        {
            var v = svc.Create(req);
            return Results.Created($"/vehicles/{v.Id}", v);
        });

        app.MapPut("/vehicles/{id:guid}", (Guid id, VehicleRequest req, VehicleService svc) =>
        {
            var v = svc.Update(id, req);
            return v is null ? Results.NotFound() : Results.Ok(v);
        });

        app.MapDelete("/vehicles/{id:guid}", (Guid id, VehicleService svc) =>
        {
            var deleted = svc.Delete(id);
            return deleted ? Results.NoContent() : Results.NotFound();
        });
    }
}
