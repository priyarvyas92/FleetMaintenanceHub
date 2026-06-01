import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { VehicleService } from './vehicle.service';
import { Vehicle } from './models';

const API = 'http://localhost:5003';

const mockVehicle: Vehicle = {
  id: '00000000-0000-0000-0000-000000000001',
  make: 'Ford',
  model: 'F-150',
  year: 2021,
  licensePlate: 'ABC-1234',
  vin: '1FTFW1ET5MKE12345',
  mileage: 42500,
  status: 'Active',
  averageMpg: 20.5,
};

describe('VehicleService', () => {
  let service: VehicleService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(VehicleService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getVehicles() sends GET to /vehicles and returns list', () => {
    service.getVehicles().subscribe((vehicles) => {
      expect(vehicles).toEqual([mockVehicle]);
    });

    const req = httpMock.expectOne(`${API}/vehicles`);
    expect(req.request.method).toBe('GET');
    req.flush([mockVehicle]);
  });

  it('getVehicle() sends GET to /vehicles/:id and returns single vehicle', () => {
    service.getVehicle(mockVehicle.id).subscribe((v) => {
      expect(v).toEqual(mockVehicle);
    });

    const req = httpMock.expectOne(`${API}/vehicles/${mockVehicle.id}`);
    expect(req.request.method).toBe('GET');
    req.flush(mockVehicle);
  });

  it('createVehicle() sends POST to /vehicles with correct body', () => {
    const { id, ...payload } = mockVehicle;
    service.createVehicle(payload).subscribe((v) => {
      expect(v).toEqual(mockVehicle);
    });

    const req = httpMock.expectOne(`${API}/vehicles`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockVehicle);
  });

  it('updateVehicle() sends PUT to /vehicles/:id with correct body', () => {
    const { id, ...payload } = mockVehicle;
    service.updateVehicle(id, payload).subscribe((v) => {
      expect(v).toEqual(mockVehicle);
    });

    const req = httpMock.expectOne(`${API}/vehicles/${id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush(mockVehicle);
  });

  it('deleteVehicle() sends DELETE to /vehicles/:id', () => {
    service.deleteVehicle(mockVehicle.id).subscribe();

    const req = httpMock.expectOne(`${API}/vehicles/${mockVehicle.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
