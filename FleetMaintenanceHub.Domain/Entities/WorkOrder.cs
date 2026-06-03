namespace FleetMaintenanceHub.Domain.Entities;

public enum WorkOrderStatus { Open, InProgress, Completed }

public enum Priority { Low, Medium, High }

public record WorkOrder(
    Guid Id,
    Guid VehicleId,
    string Title,
    string Description,
    WorkOrderStatus Status,
    Priority Priority,
    DateTime CreatedAt,
    DateTime UpdatedAt
);
