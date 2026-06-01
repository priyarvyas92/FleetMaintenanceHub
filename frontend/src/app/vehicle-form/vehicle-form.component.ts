import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { VehicleService } from '../vehicle.service';
import { VehicleStatus } from '../models';

@Component({
  selector: 'app-vehicle-form',
  imports: [FormsModule],
  templateUrl: './vehicle-form.component.html',
  styleUrl: './vehicle-form.component.css',
})
export class VehicleFormComponent {
  private vehicleService = inject(VehicleService);
  private router = inject(Router);

  submitting = signal(false);
  error = signal<string | null>(null);

  form = {
    make: '',
    model: '',
    year: new Date().getFullYear(),
    licensePlate: '',
    vin: '',
    mileage: 0,
    status: 'Active' as VehicleStatus,
    averageMpg: 0,
  };

  submit() {
    this.submitting.set(true);
    this.error.set(null);
    this.vehicleService.createVehicle(this.form).subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        this.error.set('Failed to create vehicle. Please try again.');
        this.submitting.set(false);
      },
    });
  }

  cancel() {
    this.router.navigate(['/']);
  }
}
