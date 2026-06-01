import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { WorkOrder, WorkOrderStatus } from './models';

const API = 'http://localhost:5003';

@Injectable({ providedIn: 'root' })
export class WorkOrderService {
  private http = inject(HttpClient);

  getWorkOrders(vehicleId: string): Observable<WorkOrder[]> {
    return this.http.get<WorkOrder[]>(`${API}/vehicles/${vehicleId}/workorders`);
  }

  createWorkOrder(w: Omit<WorkOrder, 'id' | 'createdAt' | 'updatedAt'>): Observable<WorkOrder> {
    return this.http.post<WorkOrder>(`${API}/workorders`, w);
  }

  updateWorkOrder(id: string, w: Partial<WorkOrder>): Observable<WorkOrder> {
    return this.http.put<WorkOrder>(`${API}/workorders/${id}`, w);
  }

  patchStatus(id: string, status: WorkOrderStatus): Observable<WorkOrder> {
    return this.http.patch<WorkOrder>(`${API}/workorders/${id}/status`, { status });
  }

  deleteWorkOrder(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/workorders/${id}`);
  }
}
