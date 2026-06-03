# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FleetMaintenanceHub is a full-stack fleet management application with an Angular 21 frontend and a .NET 10 backend. It manages vehicles and work orders with full CRUD via a REST API backed by in-memory stores. The backend follows **Clean Architecture** with four separate .NET projects.

## Commands

### Backend (.NET 10)

Run from `backend/`:

```bash
dotnet run                        # Start API on http://localhost:5003
dotnet run --launch-profile https # Also bind https://localhost:7062
dotnet build                      # Build only
```

Run backend tests from `backend.Tests/`:

```bash
dotnet test                       # Run all xUnit integration tests
dotnet test --filter "FullyQualifiedName~VehicleApiTests"  # Run a single test class
```

### Frontend (Angular 21)

Run from `frontend/`:

```bash
npm start               # ng serve — dev server on http://localhost:4200
npm run build           # Production build
npm test                # Run all tests with vitest
npx vitest run src/app/vehicle.service.spec.ts  # Run a single test file
npx prettier --write .  # Format all files
```

## Architecture

### Backend — Clean Architecture

```
FleetMaintenanceHub/
├── FleetMaintenanceHub.Domain/           # Layer 1 — pure domain objects, no dependencies
│   └── Entities/
│       ├── Vehicle.cs                    # Vehicle record + VehicleStatus enum
│       └── WorkOrder.cs                  # WorkOrder record + WorkOrderStatus + Priority enums
│
├── FleetMaintenanceHub.Application/      # Layer 2 — use-case logic, depends only on Domain
│   ├── Interfaces/
│   │   ├── IVehicleRepository.cs         # Repository contract for vehicles
│   │   └── IWorkOrderRepository.cs       # Repository contract for work orders
│   ├── DTOs/
│   │   ├── VehicleRequest.cs             # Create/update vehicle payload
│   │   ├── WorkOrderRequest.cs           # Create/update work order payload
│   │   └── PatchStatusRequest.cs         # PATCH status payload
│   └── Services/
│       ├── VehicleService.cs             # Vehicle business logic (CRUD + cascade delete)
│       └── WorkOrderService.cs           # Work order business logic (CRUD + status patch)
│
├── FleetMaintenanceHub.Infrastructure/   # Layer 3 — implements Application interfaces
│   ├── Persistence/
│   │   └── SeedData.cs                   # Fixed GUIDs for deterministic seed vehicles
│   └── Repositories/
│       ├── InMemoryVehicleRepository.cs  # List<Vehicle> store (seeded with 2 vehicles)
│       └── InMemoryWorkOrderRepository.cs# List<WorkOrder> store (seeded with 2 orders)
│
├── backend/                              # Layer 4 — Web/API entry point
│   ├── Endpoints/
│   │   ├── VehicleEndpoints.cs           # IEndpointRouteBuilder extension for /vehicles
│   │   └── WorkOrderEndpoints.cs         # IEndpointRouteBuilder extension for /workorders
│   └── Program.cs                        # DI wiring, middleware, route registration
│
├── backend.Tests/                        # xUnit integration tests
│   ├── VehicleApiTests.cs
│   └── WorkOrderApiTests.cs
│
└── frontend/src/app/
    ├── models.ts                         # Shared TypeScript interfaces (Vehicle, WorkOrder)
    ├── vehicle.service.ts                # HttpClient wrapper for /vehicles
    ├── workorder.service.ts              # HttpClient wrapper for /workorders
    ├── app.routes.ts                     # Route definitions
    ├── dashboard/                        # Vehicle list (root route "/")
    ├── vehicle-detail/                   # Vehicle + work order detail (route "/vehicles/:id")
    └── vehicle-form/                     # Create/edit vehicle form (route "/vehicles/new")
```

### Dependency rules

```
[backend/Web] → [Application] → [Domain]
                      ↑
               [Infrastructure]
```

- **Domain** has no dependencies — pure C# records and enums.
- **Application** depends only on Domain. It owns the repository interfaces and service logic.
- **Infrastructure** implements the Application interfaces with in-memory `List<T>` stores.
- **backend (Web)** references Application (for services/DTOs) and Infrastructure (to register concrete types in DI). Routes are organized as `IEndpointRouteBuilder` extension methods in `Endpoints/`.

### Backend patterns

Repositories are registered as **singletons** (to preserve in-memory state across requests); services are **scoped**. Enums are serialized as strings via `JsonStringEnumConverter`.

Seed data uses fixed GUIDs defined in `Infrastructure/Persistence/SeedData.cs` so both repositories can reference the same vehicle IDs without coupling to each other.

API surface:
- `GET/POST /vehicles`, `GET/PUT/DELETE /vehicles/{id}`
- `GET /vehicles/{vehicleId}/workorders`
- `GET/POST /workorders`, `PUT/DELETE /workorders/{id}`, `PATCH /workorders/{id}/status`

CORS is configured to allow `http://localhost:4200`. OpenAPI is available at `/openapi/v1.json` in development.

Backend integration tests use `WebApplicationFactory<Program>` — `Program` must remain a public top-level class in `backend/Program.cs`. The test project references `backend.csproj` directly (which transitively pulls in Application, Infrastructure, and Domain).

### Frontend patterns

Angular standalone components — no NgModules. `provideHttpClient()` is registered in `app.config.ts`; services use `inject(HttpClient)`. The test runner is **vitest** (not Karma/Jest). TypeScript strict mode is enabled with `strictTemplates` and `strictInjectionParameters`.

The API base URL (`http://localhost:5003`) is hardcoded as a `const API` at the top of each service file.

Prettier is configured with `singleQuote: true`, `printWidth: 100`, and the Angular HTML parser for `.html` files.
