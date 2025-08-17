import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Vehicle } from '../entities/dealerEntities';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {

  private vehicleApiUrl = 'http://localhost:8081/api/vehicles';

  constructor(private http: HttpClient) { }

  getVehicleByName(name: string): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${this.vehicleApiUrl}/getItemByName`, { params: { name } });
  }

  getAllVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(`${this.vehicleApiUrl}/getAll`);
  }

  addVehicle(vehicle: Vehicle): Observable<Vehicle> {
    return this.http.post<Vehicle>(`${this.vehicleApiUrl}/addVehicle`, vehicle);
  }

  editVehicle(vehicle: Vehicle): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.vehicleApiUrl}/editVehicle`, vehicle);
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.vehicleApiUrl}/deleteVehicle/${id}`);
  }


}
