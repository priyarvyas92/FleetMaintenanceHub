using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.DTOs;

public record WorkOrderRequest(
    Guid VehicleId,
    string Title,
    string Description,
    WorkOrderStatus Status,
    Priority Priority
);
