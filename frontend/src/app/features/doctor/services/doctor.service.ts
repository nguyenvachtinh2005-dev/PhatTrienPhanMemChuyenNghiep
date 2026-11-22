import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Account } from '../../../models/account.model/account.model-module';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private readonly apiUrl = 'http://localhost:3001/api/doctor';

  constructor(private http: HttpClient) {}

  // Lấy danh sách bệnh nhân thuộc quyền quản lý của bác sĩ
  getMyPatients(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.apiUrl}/my-patients`);
  }

  // Lấy hồ sơ chuyên môn / chứng chỉ hành nghề của bác sĩ hiện tại
  getDoctorProfessionalProfile(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${userId}/doctor-professional-profile`);
  }
}