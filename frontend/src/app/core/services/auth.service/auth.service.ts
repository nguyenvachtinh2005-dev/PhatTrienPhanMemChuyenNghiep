
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  PatientRegisterRequest,
  DoctorRegisterRequest,
  LoginRequest,
  LoginData
} from '../../../models/auth.model/auth.model-module';
import { ApiResponse, RegisterResponse } from '../../../models/api.model/api.model-module';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly apiUrl = 'http://localhost:3001/api/auth';

  constructor(private http: HttpClient) {}

  // Đăng ký tài khoản bác sĩ
  registerDoctor(data: DoctorRegisterRequest): Observable<RegisterResponse> {
  return this.http.post<RegisterResponse>(
    `${this.apiUrl}/register/doctor`,
    data
  );
}

  //Đăng ký tài khoản bệnh nhân
  registerPatient(data: PatientRegisterRequest): Observable<RegisterResponse> {
  return this.http.post<RegisterResponse>(
    `${this.apiUrl}/register/patient`,
    data
  );
}

  // Đăng nhập
  login(data: LoginRequest): Observable<ApiResponse<LoginData>> {
    return this.http
      .post<ApiResponse<LoginData>>(
        `${this.apiUrl}/login`,
        data
      )
      .pipe(
        tap(response => {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem(
            'account',
            JSON.stringify(response.data.user)
          );
        })
      );
  }

  // Lấy JWT Token
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  // Kiểm tra đăng nhập
  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  // Đăng xuất
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('account');
  }
}
