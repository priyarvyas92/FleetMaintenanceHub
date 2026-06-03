using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.Interfaces;

public interface IVehicleRepository
{
    IReadOnlyList<Vehicle> GetAll();
    Vehicle? GetById(Guid id);
    Vehicle Add(Vehicle vehicle);
    Vehicle? Update(Guid id, Vehicle vehicle);
    bool Delete(Guid id);
}
