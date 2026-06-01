# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FleetMaintenanceHub is a full-stack fleet management application with an Angular 21 frontend and a .NET 10 minimal API backend. It manages vehicles and work orders with full CRUD via a REST API backed by in-memory stores.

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

```
FleetMaintenanceHub/
├── backend/              # .NET 10 minimal API
│   └── Program.cs        # All routes + record models defined here
├── backend.Tests/        # xUnit integration tests using WebApplicationFactory
│   ├── VehicleApiTests.cs
│   └── WorkOrderApiTests.cs
└── frontend/src/app/
    ├── models.ts                     # Shared TypeScript interfaces (Vehicle, WorkOrder)
    ├── vehicle.service.ts            # HttpClient wrapper for /vehicles
    ├── workorder.service.ts          # HttpClient wrapper for /workorders
    ├── app.routes.ts                 # Route definitions
    ├── dashboard/                    # Vehicle list (root route "/")
    ├── vehicle-detail/               # Vehicle + work order detail (route "/vehicles/:id")
    └── vehicle-form/                 # Create/edit vehicle form (route "/vehicles/new")
```

### Backend patterns

All routes and record types live in `Program.cs` — no controllers. Data is stored in two `List<T>` in-memory stores (seeded with two vehicles and two work orders). Enums are serialized as strings via `JsonStringEnumConverter`.

API surface:
- `GET/POST /vehicles`, `GET/PUT/DELETE /vehicles/{id}`
- `GET /vehicles/{vehicleId}/workorders`
- `GET/POST /workorders`, `PUT/DELETE /workorders/{id}`, `PATCH /workorders/{id}/status`

CORS is configured to allow `http://localhost:4200`. OpenAPI is available at `/openapi/v1.json` in development.

Backend integration tests use `WebApplicationFactory<Program>` — `Program` must remain a public implicit top-level class. The test project references `backend.csproj` directly.

### Frontend patterns

Angular standalone components — no NgModules. `provideHttpClient()` is registered in `app.config.ts`; services use `inject(HttpClient)`. The test runner is **vitest** (not Karma/Jest). TypeScript strict mode is enabled with `strictTemplates` and `strictInjectionParameters`.

The API base URL (`http://localhost:5003`) is hardcoded as a `const API` at the top of each service file.

Prettier is configured with `singleQuote: true`, `printWidth: 100`, and the Angular HTML parser for `.html` files.
