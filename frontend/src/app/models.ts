export type VehicleStatus = 'Active' | 'Inactive';
export type WorkOrderStatus = 'Open' | 'InProgress' | 'Completed';
export type Priority = 'Low' | 'Medium' | 'High';

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  licensePlate: string;
  vin: string;
  mileage: number;
  status: VehicleStatus;
  averageMpg: number;
}

export interface WorkOrder {
  id: string;
  vehicleId: string;
  title: string;
  description: string;
  status: WorkOrderStatus;
  priority: Priority;
  createdAt: string;
  updatedAt: string;
}
