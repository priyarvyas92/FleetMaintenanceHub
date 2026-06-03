using FleetMaintenanceHub.Application.Interfaces;
using FleetMaintenanceHub.Domain.Entities;
using FleetMaintenanceHub.Infrastructure.Persistence;

namespace FleetMaintenanceHub.Infrastructure.Repositories;

public class InMemoryVehicleRepository : IVehicleRepository
{
    private readonly List<Vehicle> _vehicles =
    [
        new(SeedData.FordF150Id,  "Ford",       "F-150",    2021, "ABC-1234", "1FTFW1ET5MKE12345", 42500, VehicleStatus.Active, 20.5),
        new(SeedData.SilveradoId, "Chevrolet",  "Silverado", 2019, "XYZ-9876", "3GCUKREC5KG123456", 78200, VehicleStatus.Active, 18.2),
    ];

    public IReadOnlyList<Vehicle> GetAll() => _vehicles.AsReadOnly();

    public Vehicle? GetById(Guid id) => _vehicles.Find(x => x.Id == id);

    public Vehicle Add(Vehicle vehicle)
    {
        _vehicles.Add(vehicle);
        return vehicle;
    }

    public Vehicle? Update(Guid id, Vehicle vehicle)
    {
        var idx = _vehicles.FindIndex(x => x.Id == id);
        if (idx < 0) return null;
        _vehicles[idx] = vehicle;
        return vehicle;
    }

    public bool Delete(Guid id) => _vehicles.RemoveAll(x => x.Id == id) > 0;
}
