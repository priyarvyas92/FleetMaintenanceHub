import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';
import { VehicleDetailComponent } from './vehicle-detail.component';
import { Vehicle, WorkOrder } from '../models';

const API = 'http://localhost:5003';
const VEHICLE_ID = 'v1';

const mockVehicle: Vehicle = {
  id: VEHICLE_ID,
  make: 'Ford',
  model: 'F-150',
  year: 2021,
  licensePlate: 'ABC-1234',
  vin: '1FTFW1ET5MKE12345',
  mileage: 42500,
  status: 'Active',
  averageMpg: 20.5,
};

const mockWorkOrders: WorkOrder[] = [
  {
    id: 'wo1',
    vehicleId: VEHICLE_ID,
    title: 'Oil Change',
    description: 'Change oil',
    status: 'Open',
    priority: 'Low',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

describe('VehicleDetailComponent', () => {
  let fixture: ComponentFixture<VehicleDetailComponent>;
  let component: VehicleDetailComponent;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => VEHICLE_ID } } },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VehicleDetailComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  function flushInit() {
    fixture.detectChanges();
    httpMock.expectOne(`${API}/vehicles/${VEHICLE_ID}`).flush(mockVehicle);
    httpMock.expectOne(`${API}/vehicles/${VEHICLE_ID}/workorders`).flush(mockWorkOrders);
  }

  it('should create', () => {
    flushInit();
    expect(component).toBeTruthy();
  });

  it('should load vehicle and work orders on init', () => {
    flushInit();
    expect(component.vehicle()).toEqual(mockVehicle);
    expect(component.workOrders()).toEqual(mockWorkOrders);
    expect(component.loading()).toBe(false);
    expect(component.error()).toBeNull();
  });

  it('should set error when vehicle is not found', () => {
    fixture.detectChanges();
    httpMock
      .expectOne(`${API}/vehicles/${VEHICLE_ID}`)
      .flush(null, { status: 404, statusText: 'Not Found' });

    expect(component.error()).toBe('Vehicle not found.');
    expect(component.loading()).toBe(false);
  });

  it('should set error when work orders fail to load', () => {
    fixture.detectChanges();
    httpMock.expectOne(`${API}/vehicles/${VEHICLE_ID}`).flush(mockVehicle);
    httpMock
      .expectOne(`${API}/vehicles/${VEHICLE_ID}/workorders`)
      .flush(null, { status: 500, statusText: 'Server Error' });

    expect(component.error()).toBe('Could not load work orders.');
    expect(component.loading()).toBe(false);
  });

  it('deleteWorkOrder() removes the work order from the signal', () => {
    flushInit();

    component.deleteWorkOrder('wo1');
    httpMock.expectOne(`${API}/workorders/wo1`).flush(null, { status: 204, statusText: 'No Content' });

    expect(component.workOrders()).toHaveLength(0);
  });

  it('changeStatus() updates the work order status in the signal', () => {
    flushInit();

    const updated = { ...mockWorkOrders[0], status: 'Completed' as const };
    component.changeStatus(mockWorkOrders[0], 'Completed');
    httpMock.expectOne(`${API}/workorders/wo1/status`).flush(updated);

    expect(component.workOrders()[0].status).toBe('Completed');
  });

  it('submitWorkOrder() adds new order and resets form', () => {
    flushInit();

    component.newOrder = { ...component.newOrder, title: 'New Task', description: 'Details' };
    component.showAddForm.set(true);
    component.submitWorkOrder();

    const newOrder: WorkOrder = {
      id: 'wo2',
      vehicleId: VEHICLE_ID,
      title: 'New Task',
      description: 'Details',
      status: 'Open',
      priority: 'Medium',
      createdAt: '2024-06-01T00:00:00Z',
      updatedAt: '2024-06-01T00:00:00Z',
    };
    httpMock.expectOne(`${API}/workorders`).flush(newOrder);

    expect(component.workOrders()).toHaveLength(2);
    expect(component.showAddForm()).toBe(false);
    expect(component.newOrder.title).toBe('');
  });

  it('priorityClass() returns correct CSS class for each priority', () => {
    expect(component.priorityClass('Low')).toBe('priority-low');
    expect(component.priorityClass('Medium')).toBe('priority-medium');
    expect(component.priorityClass('High')).toBe('priority-high');
  });

  it('statusClass() returns correct CSS class for each status', () => {
    expect(component.statusClass('Open')).toBe('status-open');
    expect(component.statusClass('InProgress')).toBe('status-inprogress');
    expect(component.statusClass('Completed')).toBe('status-completed');
  });

  it('goBack() navigates to /', () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigate');
    component.goBack();
    expect(spy).toHaveBeenCalledWith(['/']);
  });
});
