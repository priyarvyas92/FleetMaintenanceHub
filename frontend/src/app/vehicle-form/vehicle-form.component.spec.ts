import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { VehicleFormComponent } from './vehicle-form.component';
import { Vehicle } from '../models';

const API = 'http://localhost:5003';

const mockCreated: Vehicle = {
  id: 'new-id',
  make: 'Toyota',
  model: 'Camry',
  year: 2022,
  licensePlate: 'TEST-001',
  vin: 'VIN123',
  mileage: 0,
  status: 'Active',
  averageMpg: 32,
};

describe('VehicleFormComponent', () => {
  let fixture: ComponentFixture<VehicleFormComponent>;
  let component: VehicleFormComponent;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleFormComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialise with empty strings and default values', () => {
    expect(component.form.make).toBe('');
    expect(component.form.model).toBe('');
    expect(component.form.licensePlate).toBe('');
    expect(component.form.vin).toBe('');
    expect(component.form.mileage).toBe(0);
    expect(component.form.averageMpg).toBe(0);
    expect(component.form.status).toBe('Active');
    expect(component.form.year).toBe(new Date().getFullYear());
  });

  it('should start with submitting=false and error=null', () => {
    expect(component.submitting()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('submit() POSTs to /vehicles, sets submitting=true, then navigates to / on success', () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate');

    component.form.make = 'Toyota';
    component.form.model = 'Camry';
    component.submit();

    expect(component.submitting()).toBe(true);

    httpMock.expectOne(`${API}/vehicles`).flush(mockCreated);

    expect(spy).toHaveBeenCalledWith(['/']);
  });

  it('submit() sets error message and resets submitting on API failure', () => {
    component.form.make = 'Toyota';
    component.submit();

    httpMock
      .expectOne(`${API}/vehicles`)
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(component.error()).toBe('Failed to create vehicle. Please try again.');
    expect(component.submitting()).toBe(false);
  });

  it('cancel() navigates to / without making any HTTP request', () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate');

    component.cancel();

    expect(spy).toHaveBeenCalledWith(['/']);
    httpMock.expectNone(`${API}/vehicles`);
  });
});
