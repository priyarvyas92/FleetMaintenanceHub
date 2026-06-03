using FleetMaintenanceHub.Application.DTOs;
using FleetMaintenanceHub.Application.Interfaces;
using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.Services;

public class VehicleService(IVehicleRepository vehicleRepo, IWorkOrderRepository workOrderRepo)
{
    public IReadOnlyList<Vehicle> GetAll() => vehicleRepo.GetAll();

    public Vehicle? GetById(Guid id) => vehicleRepo.GetById(id);

    public Vehicle Create(VehicleRequest req)
    {
        var vehicle = new Vehicle(Guid.NewGuid(), req.Make, req.Model, req.Year,
            req.LicensePlate, req.Vin, req.Mileage, req.Status, req.AverageMpg);
        return vehicleRepo.Add(vehicle);
    }

    public Vehicle? Update(Guid id, VehicleRequest req)
    {
        var updated = new Vehicle(id, req.Make, req.Model, req.Year,
            req.LicensePlate, req.Vin, req.Mileage, req.Status, req.AverageMpg);
        return vehicleRepo.Update(id, updated);
    }

    public bool Delete(Guid id)
    {
        var deleted = vehicleRepo.Delete(id);
        if (deleted) workOrderRepo.DeleteByVehicleId(id);
        return deleted;
    }
}
