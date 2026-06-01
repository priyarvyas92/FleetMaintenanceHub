import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { DashboardComponent } from './dashboard.component';
import { Vehicle } from '../models';

const API = 'http://localhost:5003';

const mockVehicles: Vehicle[] = [
  {
    id: 'v1',
    make: 'Ford',
    model: 'F-150',
    year: 2021,
    licensePlate: 'ABC-1234',
    vin: '1FTFW1ET5MKE12345',
    mileage: 42500,
    status: 'Active',
    averageMpg: 20.5,
  },
  {
    id: 'v2',
    make: 'Chevrolet',
    model: 'Silverado',
    year: 2019,
    licensePlate: 'XYZ-9876',
    vin: '3GCUKREC5KG123456',
    mileage: 78200,
    status: 'Active',
    averageMpg: 18.2,
  },
];

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let component: DashboardComponent;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${API}/vehicles`).flush([]);
    expect(component).toBeTruthy();
  });

  it('should start in loading state', () => {
    expect(component.loading()).toBe(true);
    expect(component.error()).toBeNull();
  });

  it('should populate vehicles and clear loading on success', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${API}/vehicles`).flush(mockVehicles);

    expect(component.vehicles()).toEqual(mockVehicles);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('should set an error message and clear loading on API failure', () => {
    fixture.detectChanges();
    httpMock
      .expectOne(`${API}/vehicles`)
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(component.error()).toContain('Could not load vehicles');
    expect(component.loading()).toBe(false);
  });

  it('openVehicle() navigates to /vehicles/:id', () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate');
    component.openVehicle('v1');
    expect(spy).toHaveBeenCalledWith(['/vehicles', 'v1']);
  });

  it('addVehicle() navigates to /vehicles/new', () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate');
    component.addVehicle();
    expect(spy).toHaveBeenCalledWith(['/vehicles/new']);
  });
});
