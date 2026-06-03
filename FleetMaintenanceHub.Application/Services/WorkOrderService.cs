using FleetMaintenanceHub.Application.DTOs;
using FleetMaintenanceHub.Application.Interfaces;
using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.Services;

public class WorkOrderService(IVehicleRepository vehicleRepo, IWorkOrderRepository workOrderRepo)
{
    public IReadOnlyList<WorkOrder>? GetByVehicleId(Guid vehicleId)
    {
        if (vehicleRepo.GetById(vehicleId) is null) return null;
        return workOrderRepo.GetByVehicleId(vehicleId);
    }

    public WorkOrder? GetById(Guid id) => workOrderRepo.GetById(id);

    public (WorkOrder? workOrder, string? error) Create(WorkOrderRequest req)
    {
        if (vehicleRepo.GetById(req.VehicleId) is null)
            return (null, "Vehicle not found.");

        var now = DateTime.UtcNow;
        var wo = new WorkOrder(Guid.NewGuid(), req.VehicleId, req.Title, req.Description,
            req.Status, req.Priority, now, now);
        return (workOrderRepo.Add(wo), null);
    }

    public WorkOrder? Update(Guid id, WorkOrderRequest req)
    {
        var existing = workOrderRepo.GetById(id);
        if (existing is null) return null;

        var updated = existing with
        {
            Title = req.Title,
            Description = req.Description,
            Status = req.Status,
            Priority = req.Priority,
            UpdatedAt = DateTime.UtcNow,
        };
        return workOrderRepo.Update(id, updated);
    }

    public WorkOrder? PatchStatus(Guid id, WorkOrderStatus status)
    {
        var existing = workOrderRepo.GetById(id);
        if (existing is null) return null;

        var updated = existing with { Status = status, UpdatedAt = DateTime.UtcNow };
        return workOrderRepo.Update(id, updated);
    }

    public bool Delete(Guid id) => workOrderRepo.Delete(id);
}
