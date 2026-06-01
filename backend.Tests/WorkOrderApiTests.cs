using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

public class WorkOrderApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;

    public WorkOrderApiTests(WebApplicationFactory<Program> factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetWorkOrdersByVehicle_ExistingVehicle_Returns200WithOrders()
    {
        var vehicleId = await CreateVehicleAsync();
        await CreateWorkOrderAsync(vehicleId);

        var response = await _client.GetAsync($"/vehicles/{vehicleId}/workorders");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonArray>();
        Assert.NotNull(body);
        Assert.Equal(1, body.Count);
    }

    [Fact]
    public async Task GetWorkOrdersByVehicle_NonExistentVehicle_Returns404()
    {
        var response = await _client.GetAsync($"/vehicles/{Guid.NewGuid()}/workorders");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task GetWorkOrderById_ExistingId_Returns200()
    {
        var vehicleId = await CreateVehicleAsync();
        var workOrderId = await CreateWorkOrderAsync(vehicleId, "Oil Change");

        var response = await _client.GetAsync($"/workorders/{workOrderId}");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("Oil Change", body!["title"]!.GetValue<string>());
    }

    [Fact]
    public async Task GetWorkOrderById_NonExistentId_Returns404()
    {
        var response = await _client.GetAsync($"/workorders/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task CreateWorkOrder_ValidRequest_Returns201WithCreatedOrder()
    {
        var vehicleId = await CreateVehicleAsync();
        var payload = new
        {
            vehicleId = Guid.Parse(vehicleId),
            title = "Brake Replacement",
            description = "Replace front brake pads",
            status = "Open",
            priority = "High",
        };

        var response = await _client.PostAsJsonAsync("/workorders", payload);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("Brake Replacement", body!["title"]!.GetValue<string>());
        Assert.Equal("Open", body["status"]!.GetValue<string>());
        Assert.Equal("High", body["priority"]!.GetValue<string>());
    }

    [Fact]
    public async Task CreateWorkOrder_InvalidVehicleId_Returns400()
    {
        var payload = new
        {
            vehicleId = Guid.NewGuid(),
            title = "Ghost Order",
            description = "Vehicle does not exist",
            status = "Open",
            priority = "Low",
        };

        var response = await _client.PostAsJsonAsync("/workorders", payload);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateWorkOrder_ExistingId_Returns200WithUpdatedData()
    {
        var vehicleId = await CreateVehicleAsync();
        var workOrderId = await CreateWorkOrderAsync(vehicleId);

        var update = new
        {
            vehicleId = Guid.Parse(vehicleId),
            title = "Updated Title",
            description = "Updated description",
            status = "InProgress",
            priority = "High",
        };
        var response = await _client.PutAsJsonAsync($"/workorders/{workOrderId}", update);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("Updated Title", body!["title"]!.GetValue<string>());
        Assert.Equal("InProgress", body["status"]!.GetValue<string>());
        Assert.Equal("High", body["priority"]!.GetValue<string>());
    }

    [Fact]
    public async Task UpdateWorkOrder_NonExistentId_Returns404()
    {
        var vehicleId = await CreateVehicleAsync();
        var update = new
        {
            vehicleId = Guid.Parse(vehicleId),
            title = "x",
            description = "x",
            status = "Open",
            priority = "Low",
        };

        var response = await _client.PutAsJsonAsync($"/workorders/{Guid.NewGuid()}", update);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task PatchWorkOrderStatus_ExistingId_Returns200WithNewStatus()
    {
        var vehicleId = await CreateVehicleAsync();
        var workOrderId = await CreateWorkOrderAsync(vehicleId);

        var request = new HttpRequestMessage(HttpMethod.Patch, $"/workorders/{workOrderId}/status")
        {
            Content = JsonContent.Create(new { status = "Completed" }),
        };
        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        Assert.Equal("Completed", body!["status"]!.GetValue<string>());
    }

    [Fact]
    public async Task PatchWorkOrderStatus_NonExistentId_Returns404()
    {
        var request = new HttpRequestMessage(HttpMethod.Patch, $"/workorders/{Guid.NewGuid()}/status")
        {
            Content = JsonContent.Create(new { status = "Completed" }),
        };

        var response = await _client.SendAsync(request);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteWorkOrder_ExistingId_Returns204()
    {
        var vehicleId = await CreateVehicleAsync();
        var workOrderId = await CreateWorkOrderAsync(vehicleId);

        var response = await _client.DeleteAsync($"/workorders/{workOrderId}");

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    public async Task DeleteWorkOrder_NonExistentId_Returns404()
    {
        var response = await _client.DeleteAsync($"/workorders/{Guid.NewGuid()}");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task DeleteVehicle_CascadeDeletesItsWorkOrders()
    {
        var vehicleId = await CreateVehicleAsync();
        await CreateWorkOrderAsync(vehicleId);

        await _client.DeleteAsync($"/vehicles/{vehicleId}");

        var response = await _client.GetAsync($"/vehicles/{vehicleId}/workorders");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    private async Task<string> CreateVehicleAsync()
    {
        var plate = "WO-" + Guid.NewGuid().ToString("N")[..6];
        var vin = "VIN" + Guid.NewGuid().ToString("N")[..10];
        var payload = new
        {
            make = "Test",
            model = "Vehicle",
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

    private async Task<string> CreateWorkOrderAsync(string vehicleId, string title = "Test Work Order")
    {
        var payload = new
        {
            vehicleId = Guid.Parse(vehicleId),
            title,
            description = "Test description",
            status = "Open",
            priority = "Medium",
        };
        var response = await _client.PostAsJsonAsync("/workorders", payload);
        var body = await response.Content.ReadFromJsonAsync<JsonObject>();
        return body!["id"]!.GetValue<string>();
    }
}
