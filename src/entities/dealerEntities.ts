
export interface Customer {
  id?: number;
  name: string;
  email: string;
  iban: string;
}

export interface Booking {
  id?: number;
  customerId: number;
  vehicleId: number;
  booked: boolean;
  startDate: Date;
  endDate:Date;

}

export interface Vehicle {
  id?: number;
  name: string;
  fin: string;
  price: number;
  image?: string;
}
