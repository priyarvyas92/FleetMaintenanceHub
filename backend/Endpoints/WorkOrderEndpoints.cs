using FleetMaintenanceHub.Application.DTOs;
using FleetMaintenanceHub.Application.Services;

namespace FleetMaintenanceHub.Web.Endpoints;

public static class WorkOrderEndpoints
{
    public static void MapWorkOrderEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/vehicles/{vehicleId:guid}/workorders", (Guid vehicleId, WorkOrderService svc) =>
        {
            var orders = svc.GetByVehicleId(vehicleId);
            return orders is null ? Results.NotFound() : Results.Ok(orders);
        });

        app.MapGet("/workorders/{id:guid}", (Guid id, WorkOrderService svc) =>
        {
            var wo = svc.GetById(id);
            return wo is null ? Results.NotFound() : Results.Ok(wo);
        });

        app.MapPost("/workorders", (WorkOrderRequest req, WorkOrderService svc) =>
        {
            var (wo, error) = svc.Create(req);
            if (error is not null) return Results.BadRequest(error);
            return Results.Created($"/workorders/{wo!.Id}", wo);
        });

        app.MapPut("/workorders/{id:guid}", (Guid id, WorkOrderRequest req, WorkOrderService svc) =>
        {
            var wo = svc.Update(id, req);
            return wo is null ? Results.NotFound() : Results.Ok(wo);
        });

        app.MapMethods("/workorders/{id:guid}/status", ["PATCH"], (Guid id, PatchStatusRequest req, WorkOrderService svc) =>
        {
            var wo = svc.PatchStatus(id, req.Status);
            return wo is null ? Results.NotFound() : Results.Ok(wo);
        });

        app.MapDelete("/workorders/{id:guid}", (Guid id, WorkOrderService svc) =>
        {
            var deleted = svc.Delete(id);
            return deleted ? Results.NoContent() : Results.NotFound();
        });
    }
}
