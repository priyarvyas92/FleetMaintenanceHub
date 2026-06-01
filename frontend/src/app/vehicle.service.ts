import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Vehicle } from './models';

const API = 'http://localhost:5003';

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private http = inject(HttpClient);

  getVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${API}/vehicles`);
  }

  getVehicle(id: string): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${API}/vehicles/${id}`);
  }

  createVehicle(v: Omit<Vehicle, 'id'>): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${API}/vehicles`, v);
  }

  updateVehicle(id: string, v: Omit<Vehicle, 'id'>): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${API}/vehicles/${id}`, v);
  }

  deleteVehicle(id: string): Observable<void> {
    return this.http.delete<void>(`${API}/vehicles/${id}`);
  }
}
