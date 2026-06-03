using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.Interfaces;

public interface IWorkOrderRepository
{
    IReadOnlyList<WorkOrder> GetByVehicleId(Guid vehicleId);
    WorkOrder? GetById(Guid id);
    WorkOrder Add(WorkOrder workOrder);
    WorkOrder? Update(Guid id, WorkOrder workOrder);
    bool Delete(Guid id);
    int DeleteByVehicleId(Guid vehicleId);
}
