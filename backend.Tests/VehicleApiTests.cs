using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

public class VehicleApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public VehicleApiTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetVehicles_Returns200WithSeededVehicles()
    {
        var response = await _client.GetAsync("/vehicles");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonArray>();
        Assert.NotNull(body);
        Assert.True(body.Count >= 2);
    }

    [Fact]
    public async Task GetVehicleById_NonExistentId_Returns404()
    {
        var response = await _client.GetAsync($"/vehicles/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetVehicleById_ExistingId_Returns200WithVehicle()
    {
        var id = await CreateVehicleAsync("Honda", "Civic");

        var response = await _client.GetAsync($"/vehicles/{id}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("Honda", body!["make"]!.GetValue<string>());
        Assert.Equal("Civic", body["model"]!.GetValue<string>());
    }

    [Fact]
    public async Task CreateVehicle_ValidRequest_Returns201WithCreatedVehicle()
    {
        var payload = new
        {
            make = "Toyota",
            model = "Camry",
            year = 2022,
            licensePlate = "TEST-001",
            vin = "VIN1234567890",
            mileage = 15000,
            status = "Active",
            averageMpg = 32.0,
        };

        var response = await _client.PostAsJsonAsync("/vehicles", payload);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.NotNull(body);
        Assert.Equal("Toyota", body!["make"]!.GetValue<string>());
        Assert.Equal("Camry", body["model"]!.GetValue<string>());
        Assert.NotNull(body["id"]?.GetValue<string>());
    }

    [Fact]
    public async Task UpdateVehicle_ExistingId_Returns200WithUpdatedData()
    {
        var id = await CreateVehicleAsync("BMW", "X5");

        var update = new
        {
            make = "BMW",
            model = "X5",
            year = 2023,
            licensePlate = "UPD-002",
            vin = "VINUPDATE001",
            mileage = 10000,
            status = "Inactive",
            averageMpg = 28.0,
        };
        var response = await _client.PutAsJsonAsync($"/vehicles/{id}", update);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("UPD-002", body!["licensePlate"]!.GetValue<string>());
        Assert.Equal("Inactive", body["status"]!.GetValue<string>());
    }

    [Fact]
    public async Task UpdateVehicle_NonExistentId_Returns404()
    {
        var update = new
        {
            make = "BMW",
            model = "X5",
            year = 2023,
            licensePlate = "XXX-001",
            vin = "VINXXX001",
            mileage = 5000,
            status = "Active",
            averageMpg = 28.0,
        };

        var response = await _client.PutAsJsonAsync($"/vehicles/{Guid.NewGuid()}", update);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteVehicle_ExistingId_Returns204()
    {
        var id = await CreateVehicleAsync("Mazda", "CX-5");

        var response = await _client.DeleteAsync($"/vehicles/{id}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task DeleteVehicle_NonExistentId_Returns404()
    {
        var response = await _client.DeleteAsync($"/vehicles/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private async Task<string> CreateVehicleAsync(string make = "Test", string model = "Vehicle")
    {
        var plate = "LP-" + Guid.NewGuid().ToString("N")[..6];
        var vin = "VIN" + Guid.NewGuid().ToString("N")[..10];
        var payload = new
        {
            make,
            model,
            year = 2022,
            licensePlate = plate,
            vin,
            mileage = 10000,
            status = "Active",
            averageMpg = 25.0,
        };
        var response = await _client.PostAsJsonAsync("/vehicles", payload);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        return body!["id"]!.GetValue<string>();
    }
}
