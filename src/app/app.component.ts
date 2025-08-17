import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Booking, Customer, Vehicle } from '../entities/dealerEntities';
import { CustomerService } from '../services/customer.service';
import { BookingService } from '../services/booking.service';
import { VehicleService } from '../services/vehicle.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    standalone: false
})
export class AppComponent implements OnInit {
  title = 'DealerUi';

  searchEmail = '';
  foundCustomer: Customer | null = null;
  customers: Customer[] = [];
  vehicles: Vehicle[] = [];
  bookings: Booking[] = [];
  bookingToUpdateId: number | null = null;
  newBookingStatus = 'booked';
  mode: string = 'listVehicle';
  customerDataSource = new MatTableDataSource<Customer>();
  vehicleDataSource = new MatTableDataSource<Vehicle>();
  bookingDataSource = new MatTableDataSource<Booking>();

    customerColumns: string[] = [ 'Id', 'Name', 'Email', 'Action']; // 'Unit'
    vahicleColumns: string[] = [ 'Id', 'Name', 'Fin', 'Price', 'Image', 'Action']; // 'Unit'
    bookingColumns: string[] = [ 'Id', 'CustomerName', 'VehicleName', 'StartDate','EndDate','Action']; // 'Unit'

  // UI State
  message = { text: '', type: '' };

  newCustomer: Customer = { name: '', email: '', iban: ''};
  selectedCustomer: Customer | null = null;
  // deleteCustomerId: number | null = null;

  newVehicle: Vehicle = { name: '', fin: '', price:0 };
  selectedVehicle: Vehicle | null = null;
  // deleteVehicleId: number | null = null;
  startDate: Date = new Date(Date.now())
  endDate: Date = new Date(Date.now())
  newBooking: Booking = { customerId: 0, vehicleId: 0, booked: true ,startDate:this.startDate, endDate: this.endDate };
  selectedBooking: Booking | null = null;
  // deleteBookingId: number | null = null;


  constructor(
    private customerService: CustomerService,
    private bookingService: BookingService,
    private vehicleService: VehicleService,
    private snackBar: MatSnackBar
  ) {}
  ngOnInit(): void {
    this.fetchCustomers();
    this.fetchVehicles();
    this.fetchBookings();
  }

  // addCustomer() {
  //   this.customerService.addCustomer(this.newCustomer).subscribe(
  //     (response) => {
  //       this.openSnackBar('Customer added successfully!', 'Dismiss');
  //       this.customers.push(response);
  //       this.newCustomer = { name: '', email: '' , iban: ''};
  //     },
  //     (error) => this.openSnackBar('Failed to add customer.', 'Dismiss')
  //   );
  // }

  getCustomerByEmail() {
    this.customerService.getCustomerByEmail(this.searchEmail).subscribe(
      (customer) => {
        this.foundCustomer = customer;
        this.openSnackBar(`Found customer: ${customer.name}`, 'Dismiss');
      },
      (error) => {
        this.foundCustomer = null;
        this.openSnackBar('Customer not found.', 'Dismiss');
      }
    );
  }

  // Booking Controller Methods
  getItemByName(vehicleName: string) {
    this.vehicleService.getVehicleByName(vehicleName).subscribe(
      (vehicle) => {
        this.openSnackBar(`Vehicle found: ${vehicle.name}`, 'Dismiss');
      },
      (error) => this.openSnackBar('Vehicle not found.', 'Dismiss')
    );
  }

  setBookingStatus() {
      if (this.bookingToUpdateId === null) {
          this.openSnackBar('Please enter a Booking ID.', 'Dismiss');
          return;
      }
      const status = this.newBookingStatus === 'booked';
      this.bookingService.setBookingStatus(this.bookingToUpdateId, status).subscribe(
          (updatedBooking) => {
              this.openSnackBar(`Booking #${updatedBooking.id} status updated to ${status ? 'Booked' : 'Canceled'}!`, 'Dismiss');
              // Update local bookings list
              const index = this.bookings.findIndex(b => b.id === updatedBooking.id);
              if (index !== -1) {
                  this.bookings[index] = updatedBooking;
              }
              this.bookingToUpdateId = null;
          },
          (error) => this.openSnackBar('Failed to update booking status.', 'Dismiss')
      );
  }

  // Utility method to handle booking creation
  handleBooking(vehicleId: number) {
    if (!this.foundCustomer) {
      this.openSnackBar('Please select a customer first.', 'Dismiss');
      return;
    }
    const newBooking: Booking = {
      customerId: this.foundCustomer.id!,
      vehicleId: vehicleId,
      booked: true,
      startDate: this.startDate,
      endDate: this.endDate
    };
    // In a real app, this would be a new POST endpoint like /api/bookings/createBooking
    // We will simulate it for now.
    const newId = this.bookings.length > 0 ? Math.max(...this.bookings.map(b => b.id!)) + 1 : 1;
    this.bookings.push({ ...newBooking, id: newId });
    this.openSnackBar('Booking created successfully!', 'Dismiss');
  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
    });
  }



  setMessage(text: string, type: string) {
    this.message = { text, type };
    setTimeout(() => this.message = { text: '', type: '' }, 3000);
  }

  getCustomerName(booking: Booking){
      return this.customers?.find(u => u.id === booking.customerId)?.name?? 'N/A'
  }
  getVehicleName(booking: Booking){
      return this.vehicles?.find(u => u.id === booking.customerId)?.name?? 'N/A'
  }
  fetchCustomers() {
    this.customerService.getAllCustomers().subscribe(
      (customers) => {
        this.customers = customers;
        this.customerDataSource.data = this.customers;
        this.setMessage('Customers loaded successfully!', 'success');
      },
      (error) => this.setMessage('Failed to load customers.', 'error')
    );
  }

  // UPDATED: Now fetches vehicles from the API
  fetchVehicles() {
    this.vehicleService.getAllVehicles().subscribe(
      (vehicles) => {
        this.vehicles = vehicles;
        this.vehicleDataSource.data = this.vehicles;
        this.setMessage('Vehicles loaded successfully!', 'success');
      },
      (error) => this.setMessage('Failed to load vehicles.', 'error')
    );
  }

  // NEW: Fetches bookings from the API
  fetchBookings() {
    this.bookingService.getAllBookings().subscribe(
      (bookings) => {
        this.bookings = bookings;
        this.bookingDataSource.data = this.bookings;
        this.setMessage('Bookings loaded successfully!', 'success');
      },
      (error) => this.setMessage('Failed to load bookings.', 'error')
    );
  }

  addVehicle() {
    this.vehicleService.addVehicle(this.newVehicle).subscribe(
      (response) => {
        this.openSnackBar('Vehicle added successfully!', 'Dismiss');
        this.vehicles.push(response);
        this.newVehicle = { name: '', fin: '', price: 0 };
        this.mode = 'listVehicle'
      },
      (error) => this.openSnackBar('Failed to add vehicle.', 'Dismiss')
    );
  }

  editVehicle() {
    if (this.selectedVehicle) {
      this.vehicleService.editVehicle(this.selectedVehicle).subscribe(
        () => {
          this.openSnackBar('Vehicle updated successfully!', 'Dismiss');
          this.fetchVehicles();
          this.selectedVehicle = null;
          this.mode = 'listVehicle'
        },
        (error) => this.openSnackBar('Failed to update vehicle.', 'Dismiss')
      );
    }
  }

  deleteVehicle() {
    let deleteVehicleId: number = this.selectedVehicle?.id?? 0;
    if (deleteVehicleId) {
      this.vehicleService.deleteVehicle(deleteVehicleId).subscribe(
        () => {
          this.openSnackBar('Vehicle deleted successfully!', 'Dismiss');
          this.fetchVehicles();
          this.selectedVehicle = null;
          this.mode = 'listVehicle'
        },
        (error) => this.openSnackBar('Failed to delete vehicle.', 'Dismiss')
      );
    }
  }

  addCustomer() {
    this.customerService.addCustomer(this.newCustomer).subscribe(
      (response) => {
        this.openSnackBar('Customer added successfully!', 'Dismiss');
        this.customers.push(response);
        this.newCustomer = { name: '', email: '' , iban: ''};
        this.mode = 'listCustomer'
      },
      (error) => this.openSnackBar('Failed to add customer.', 'Dismiss')
    );
  }
  editCustomer() {
    if (this.selectedCustomer) {
      this.customerService.editCustomer(this.selectedCustomer).subscribe(
        () => {
          this.openSnackBar('Customer updated successfully!', 'Dismiss');
          this.fetchCustomers();
          this.selectedCustomer = null
          this.mode = 'listCustomer'
        },
        (error) => this.openSnackBar('Failed to update customer.', 'Dismiss')
      );
    }
  }
  deleteCustomer() {
    let deleteCustomerId: number = this.selectedCustomer?.id?? 0;
    if (deleteCustomerId > 0) {
      this.customerService.deleteCustomer(deleteCustomerId).subscribe(
        () => {
          this.openSnackBar('Customer deleted successfully!', 'Dismiss');
          this.fetchCustomers();
          this.selectedCustomer = null;
          this.mode = 'listCustomer'
        },
        (error) => this.openSnackBar('Failed to delete customer.', 'Dismiss')
      );
    }
  }
onCustomerChange(event: any){
  this.selectedCustomer = event?.value?? this.selectedCustomer;
}
onVehicleChange(event: any){
  this.selectedVehicle = event?.value?? this.selectedVehicle;
}
  addBooking() {
    if (this.selectedCustomer && this.selectedVehicle) {
      this.newBooking = { customerId: this.selectedCustomer.id, vehicleId:this.selectedVehicle?.id, booked:true, startDate:this.startDate, endDate: this.endDate }
      this.bookingService.addBooking(this.newBooking).subscribe(
        (response) => {
          this.openSnackBar('Booking added successfully!', 'Dismiss');
          this.bookings.push(response);
          this.newBooking = { customerId: 0, vehicleId: 0, booked: true ,startDate:this.startDate, endDate: this.endDate };
          this.mode = 'listBooking'
        },
        (error) => this.openSnackBar('Failed to add booking.', 'Dismiss')
      );
    }
  }

  editBooking() {
    if (this.selectedBooking) {
      // this.selectedBooking = { customerId: this.selectedCustomer.id, vehicleId:this.selectedVehicle?.id, booked:true}
      this.bookingService.editBooking(this.selectedBooking).subscribe(
        () => {
          this.openSnackBar('Booking updated successfully!', 'Dismiss');
          this.fetchBookings();
          this.selectedBooking = null
          this.mode = 'listBooking'
        },
        (error) => this.openSnackBar('Failed to update booking.', 'Dismiss')
      );
    }
  }

  deleteBooking() {
   let deleteBookingId: number = this.selectedBooking?.id?? 0;
    if (deleteBookingId > 0) {
      this.bookingService.deleteBooking(deleteBookingId).subscribe(
        () => {
          this.openSnackBar('Booking deleted successfully!', 'Dismiss');
          this.fetchBookings();
          this.selectedBooking = null
          this.mode = 'listBooking'
        },
        (error) => this.openSnackBar('Failed to delete booking.', 'Dismiss')
      );
    }
  }

  // getCustomerName(booking: Booking): string{
  //   return this.customers?.find(x => x.id == booking?.customerId)?.name?? 'N/A'
  // }

  getVehicleImageUrl(imageName: string):string{
    return imageName? "images/"+imageName: "images/noImage.png";
  }

  images: string[] = ['960px-2023_Mercedes-AMG_X167_IMG_2931.jpg','960px-2024_Mercedes-Benz_V297_IMG_1268.jpg','960px-Mercedes-AMG_One_at_the_2022_Goodwood_Festival_of_Speed.jpg','960px-Mercedes-Benz_A_250_e_Limousine_AMG_Line_(V_177,_Facelift)_–_f_30062024.jpg','960px-Mercedes-Benz_C_300_d_AMG_Line_(W_206)_–_f_10032024.jpg','960px-Mercedes-Benz_C174_350_4Matic_DSC_8529.jpg', '960px-Mercedes-Benz_H243_(2023)_IMG_9000.jpg','960px-Mercedes-Benz_V295_350+_Classic-Days_2022_DSC_0018.jpg','960px-Mercedes-Benz_W177_(2022)_DSC_8808.jpg','960px-Mercedes-Benz_W223_IMG_4401.jpg','960px-Mercedes-Benz_W465_DSC_8927.jpg','960px-Mercedes-Benz_X294_IMG_8675.jpg','960px-Mercedes-Maybach_SL_680_Monogram_DSC_8436.jpg','960px-Mercedes-Maybach_X296_EQS_680_SUV_Obsidian_Black_(7)_(cropped).jpg']


}
