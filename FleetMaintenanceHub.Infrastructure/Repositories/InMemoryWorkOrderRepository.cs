using FleetMaintenanceHub.Application.Interfaces;
using FleetMaintenanceHub.Domain.Entities;
using FleetMaintenanceHub.Infrastructure.Persistence;

namespace FleetMaintenanceHub.Infrastructure.Repositories;

public class InMemoryWorkOrderRepository : IWorkOrderRepository
{
    private readonly List<WorkOrder> _workOrders =
    [
        new(Guid.NewGuid(), SeedData.FordF150Id,  "Oil Change",       "Replace engine oil and filter",                        WorkOrderStatus.Open,       Priority.Low,  DateTime.UtcNow.AddDays(-3), DateTime.UtcNow.AddDays(-3)),
        new(Guid.NewGuid(), SeedData.SilveradoId, "Brake Inspection", "Front brake pads worn — inspect and replace if needed", WorkOrderStatus.InProgress, Priority.High, DateTime.UtcNow.AddDays(-7), DateTime.UtcNow.AddDays(-1)),
    ];

    public IReadOnlyList<WorkOrder> GetByVehicleId(Guid vehicleId) =>
        _workOrders.FindAll(x => x.VehicleId == vehicleId).AsReadOnly();

    public WorkOrder? GetById(Guid id) => _workOrders.Find(x => x.Id == id);

    public WorkOrder Add(WorkOrder workOrder)
    {
        _workOrders.Add(workOrder);
        return workOrder;
    }

    public WorkOrder? Update(Guid id, WorkOrder workOrder)
    {
        var idx = _workOrders.FindIndex(x => x.Id == id);
        if (idx < 0) return null;
        _workOrders[idx] = workOrder;
        return workOrder;
    }

    public bool Delete(Guid id) => _workOrders.RemoveAll(x => x.Id == id) > 0;

    public int DeleteByVehicleId(Guid vehicleId) =>
        _workOrders.RemoveAll(x => x.VehicleId == vehicleId);
}
