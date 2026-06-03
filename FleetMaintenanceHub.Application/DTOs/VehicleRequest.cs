using FleetMaintenanceHub.Domain.Entities;

namespace FleetMaintenanceHub.Application.DTOs;

public record VehicleRequest(
    string Make,
    string Model,
    int Year,
    string LicensePlate,
    string Vin,
    double Mileage,
    VehicleStatus Status,
    double AverageMpg
);
