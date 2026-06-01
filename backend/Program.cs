using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyMethod()
              .AllowAnyHeader());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
    app.MapOpenApi();

app.UseCors();
app.UseHttpsRedirection();

// ── In-memory stores ─────────────────────────────────────────────────────────

var vehicles = new List<Vehicle>
{
    new(Guid.NewGuid(), "Ford", "F-150", 2021, "ABC-1234", "1FTFW1ET5MKE12345", 42500, VehicleStatus.Active, 20.5),
    new(Guid.NewGuid(), "Chevrolet", "Silverado", 2019, "XYZ-9876", "3GCUKREC5KG123456", 78200, VehicleStatus.Active, 18.2),
};

var workOrders = new List<WorkOrder>
{
    new(Guid.NewGuid(), vehicles[0].Id, "Oil Change", "Replace engine oil and filter", WorkOrderStatus.Open, Priority.Low, DateTime.UtcNow.AddDays(-3), DateTime.UtcNow.AddDays(-3)),
    new(Guid.NewGuid(), vehicles[1].Id, "Brake Inspection", "Front brake pads worn — inspect and replace if needed", WorkOrderStatus.InProgress, Priority.High, DateTime.UtcNow.AddDays(-7), DateTime.UtcNow.AddDays(-1)),
};

// ── Vehicles ─────────────────────────────────────────────────────────────────

app.MapGet("/vehicles", () => Results.Ok(vehicles));

app.MapGet("/vehicles/{id:guid}", (Guid id) =>
{
    var v = vehicles.Find(x => x.Id == id);
    return v is null ? Results.NotFound() : Results.Ok(v);
});

app.MapPost("/vehicles", (VehicleRequest req) =>
{
    var v = new Vehicle(Guid.NewGuid(), req.Make, req.Model, req.Year,
        req.LicensePlate, req.Vin, req.Mileage, req.Status, req.AverageMpg);
    vehicles.Add(v);
    return Results.Created($"/vehicles/{v.Id}", v);
});

app.MapPut("/vehicles/{id:guid}", (Guid id, VehicleRequest req) =>
{
    var idx = vehicles.FindIndex(x => x.Id == id);
    if (idx < 0) return Results.NotFound();
    var updated = new Vehicle(id, req.Make, req.Model, req.Year,
        req.LicensePlate, req.Vin, req.Mileage, req.Status, req.AverageMpg);
    vehicles[idx] = updated;
    return Results.Ok(updated);
});

app.MapDelete("/vehicles/{id:guid}", (Guid id) =>
{
    var removed = vehicles.RemoveAll(x => x.Id == id);
    if (removed == 0) return Results.NotFound();
    workOrders.RemoveAll(x => x.VehicleId == id);
    return Results.NoContent();
});

// ── Work Orders ───────────────────────────────────────────────────────────────

app.MapGet("/vehicles/{vehicleId:guid}/workorders", (Guid vehicleId) =>
{
    if (!vehicles.Exists(x => x.Id == vehicleId)) return Results.NotFound();
    return Results.Ok(workOrders.FindAll(x => x.VehicleId == vehicleId));
});

app.MapGet("/workorders/{id:guid}", (Guid id) =>
{
    var wo = workOrders.Find(x => x.Id == id);
    return wo is null ? Results.NotFound() : Results.Ok(wo);
});

app.MapPost("/workorders", (WorkOrderRequest req) =>
{
    if (!vehicles.Exists(x => x.Id == req.VehicleId)) return Results.BadRequest("Vehicle not found.");
    var now = DateTime.UtcNow;
    var wo = new WorkOrder(Guid.NewGuid(), req.VehicleId, req.Title, req.Description,
        req.Status, req.Priority, now, now);
    workOrders.Add(wo);
    return Results.Created($"/workorders/{wo.Id}", wo);
});

app.MapPut("/workorders/{id:guid}", (Guid id, WorkOrderRequest req) =>
{
    var idx = workOrders.FindIndex(x => x.Id == id);
    if (idx < 0) return Results.NotFound();
    var updated = workOrders[idx] with
    {
        Title = req.Title,
        Description = req.Description,
        Status = req.Status,
        Priority = req.Priority,
        UpdatedAt = DateTime.UtcNow,
    };
    workOrders[idx] = updated;
    return Results.Ok(updated);
});

app.MapMethods("/workorders/{id:guid}/status", ["PATCH"], (Guid id, PatchStatusRequest req) =>
{
    var idx = workOrders.FindIndex(x => x.Id == id);
    if (idx < 0) return Results.NotFound();
    var updated = workOrders[idx] with { Status = req.Status, UpdatedAt = DateTime.UtcNow };
    workOrders[idx] = updated;
    return Results.Ok(updated);
});

app.MapDelete("/workorders/{id:guid}", (Guid id) =>
{
    var removed = workOrders.RemoveAll(x => x.Id == id);
    return removed == 0 ? Results.NotFound() : Results.NoContent();
});

app.Run();

// ── Models ────────────────────────────────────────────────────────────────────

enum VehicleStatus { Active, Inactive }
enum WorkOrderStatus { Open, InProgress, Completed }
enum Priority { Low, Medium, High }

record Vehicle(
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

record WorkOrder(
    Guid Id,
    Guid VehicleId,
    string Title,
    string Description,
    WorkOrderStatus Status,
    Priority Priority,
    DateTime CreatedAt,
    DateTime UpdatedAt
);

record VehicleRequest(
    string Make,
    string Model,
    int Year,
    string LicensePlate,
    string Vin,
    double Mileage,
    VehicleStatus Status,
    double AverageMpg
);

record WorkOrderRequest(
    Guid VehicleId,
    string Title,
    string Description,
    WorkOrderStatus Status,
    Priority Priority
);

record PatchStatusRequest(WorkOrderStatus Status);
