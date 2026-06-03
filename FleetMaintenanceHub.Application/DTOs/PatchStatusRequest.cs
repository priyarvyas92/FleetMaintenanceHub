using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.DTOs;

public record PatchStatusRequest(WorkOrderStatus Status);
