import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Booking } from '../entities/dealerEntities';

@Injectable({
  providedIn: 'root'
})
export class BookingService {

  private apiUrl = 'http://localhost:8081/api/bookings';

  constructor(private http: HttpClient) { }

  setBookingStatus(bookingId: number, status: boolean): Observable<Booking> {
    return this.http.put<Booking>(`${this.apiUrl}/setBookingStatus`, null, { params: { bookingId: bookingId.toString(), status: status.toString() } });
  }

  getAllBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/getAll`);
  }

  addBooking(booking: Booking): Observable<Booking> {
    return this.http.post<Booking>(`${this.apiUrl}/addBooking`, booking);
  }

  editBooking(booking: Booking): Observable<Booking> {
    return this.http.put<Booking>(`${this.apiUrl}/editBooking`, booking);
  }

  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/deleteBooking/${id}`);
  }

}
