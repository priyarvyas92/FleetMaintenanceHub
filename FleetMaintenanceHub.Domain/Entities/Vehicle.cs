namespace FleetMaintenanceHub.Domain.Entities;

public enum VehicleStatus { Active, Inactive }

public record Vehicle(
    Guid Id,
    string Make,
    string Model,
    int Year,
    string LicensePlate,
    string Vin,
    double Mileage,
    VehicleStatus Status,
    double AverageMpg
);
