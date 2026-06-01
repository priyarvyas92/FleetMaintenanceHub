import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NgClass, DecimalPipe } from '@angular/common';
import { VehicleService } from '../vehicle.service';
import { Vehicle } from '../models';

@Component({
  selector: 'app-dashboard',
  imports: [NgClass, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private vehicleService = inject(VehicleService);
  private router = inject(Router);

  vehicles = signal<Vehicle[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  ngOnInit() {
    this.vehicleService.getVehicles().subscribe({
      next: (data) => {
        this.vehicles.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load vehicles. Is the backend running on port 5003?');
        this.loading.set(false);
      },
    });
  }

  openVehicle(id: string) {
    this.router.navigate(['/vehicles', id]);
  }

  addVehicle() {
    this.router.navigate(['/vehicles/new']);
  }
}
