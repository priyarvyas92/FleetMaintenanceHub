import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, NgClass, DecimalPipe } from '@angular/common';
import { VehicleService } from '../vehicle.service';
import { WorkOrderService } from '../workorder.service';
import { Vehicle, WorkOrder, WorkOrderStatus, Priority } from '../models';

@Component({
  selector: 'app-vehicle-detail',
  imports: [FormsModule, DatePipe, NgClass, DecimalPipe],
  templateUrl: './vehicle-detail.component.html',
  styleUrl: './vehicle-detail.component.css',
})
export class VehicleDetailComponent implements OnInit {
  private vehicleService = inject(VehicleService);
  private workOrderService = inject(WorkOrderService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  vehicle = signal<Vehicle | null>(null);
  workOrders = signal<WorkOrder[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  showAddForm = signal(false);

  newOrder = {
    title: '',
    description: '',
    priority: 'Medium' as Priority,
    status: 'Open' as WorkOrderStatus,
    vehicleId: '',
  };

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.newOrder.vehicleId = id;

    this.vehicleService.getVehicle(id).subscribe({
      next: (v) => {
        this.vehicle.set(v);
        this.loadWorkOrders(id);
      },
      error: () => {
        this.error.set('Vehicle not found.');
        this.loading.set(false);
      },
    });
  }

  loadWorkOrders(vehicleId: string) {
    this.workOrderService.getWorkOrders(vehicleId).subscribe({
      next: (orders) => {
        this.workOrders.set(orders);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load work orders.');
        this.loading.set(false);
      },
    });
  }

  changeStatus(order: WorkOrder, status: WorkOrderStatus) {
    this.workOrderService.patchStatus(order.id, status).subscribe({
      next: (updated) => {
        this.workOrders.update((orders) =>
          orders.map((o) => (o.id === updated.id ? updated : o))
        );
      },
    });
  }

  deleteWorkOrder(id: string) {
    this.workOrderService.deleteWorkOrder(id).subscribe({
      next: () => this.workOrders.update((orders) => orders.filter((o) => o.id !== id)),
    });
  }

  submitWorkOrder() {
    this.workOrderService.createWorkOrder(this.newOrder).subscribe({
      next: (order) => {
        this.workOrders.update((orders) => [...orders, order]);
        this.showAddForm.set(false);
        this.newOrder = {
          title: '',
          description: '',
          priority: 'Medium',
          status: 'Open',
          vehicleId: this.vehicle()!.id,
        };
      },
      error: () => this.error.set('Failed to create work order.'),
    });
  }

  goBack() {
    this.router.navigate(['/']);
  }

  priorityClass(p: Priority): string {
    return { Low: 'priority-low', Medium: 'priority-medium', High: 'priority-high' }[p];
  }

  statusClass(s: WorkOrderStatus): string {
    return { Open: 'status-open', InProgress: 'status-inprogress', Completed: 'status-completed' }[s];
  }
}
