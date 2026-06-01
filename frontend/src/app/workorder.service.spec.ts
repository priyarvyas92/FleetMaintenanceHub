import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { WorkOrderService } from './workorder.service';
import { WorkOrder } from './models';

const API = 'http://localhost:5003';

const mockWorkOrder: WorkOrder = {
  id: '00000000-0000-0000-0000-000000000010',
  vehicleId: '00000000-0000-0000-0000-000000000001',
  title: 'Oil Change',
  description: 'Replace engine oil and filter',
  status: 'Open',
  priority: 'Low',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('WorkOrderService', () => {
  let service: WorkOrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(WorkOrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getWorkOrders() sends GET to /vehicles/:vehicleId/workorders', () => {
    const { vehicleId } = mockWorkOrder;
    service.getWorkOrders(vehicleId).subscribe((orders) => {
      expect(orders).toEqual([mockWorkOrder]);
    });

    const req = httpMock.expectOne(`${API}/vehicles/${vehicleId}/workorders`);
    expect(req.request.method).toBe('GET');
    req.flush([mockWorkOrder]);
  });

  it('createWorkOrder() sends POST to /workorders with correct body', () => {
    const { id, createdAt, updatedAt, ...payload } = mockWorkOrder;
    service.createWorkOrder(payload).subscribe((wo) => {
      expect(wo).toEqual(mockWorkOrder);
    });

    const req = httpMock.expectOne(`${API}/workorders`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockWorkOrder);
  });

  it('updateWorkOrder() sends PUT to /workorders/:id', () => {
    const partial = { title: 'Updated Title' };
    service.updateWorkOrder(mockWorkOrder.id, partial).subscribe((wo) => {
      expect(wo).toEqual(mockWorkOrder);
    });

    const req = httpMock.expectOne(`${API}/workorders/${mockWorkOrder.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(partial);
    req.flush(mockWorkOrder);
  });

  it('patchStatus() sends PATCH to /workorders/:id/status', () => {
    const updated = { ...mockWorkOrder, status: 'Completed' as const };
    service.patchStatus(mockWorkOrder.id, 'Completed').subscribe((wo) => {
      expect(wo.status).toBe('Completed');
    });

    const req = httpMock.expectOne(`${API}/workorders/${mockWorkOrder.id}/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'Completed' });
    req.flush(updated);
  });

  it('deleteWorkOrder() sends DELETE to /workorders/:id', () => {
    service.deleteWorkOrder(mockWorkOrder.id).subscribe();

    const req = httpMock.expectOne(`${API}/workorders/${mockWorkOrder.id}`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
