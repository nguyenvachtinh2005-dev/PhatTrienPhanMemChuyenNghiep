import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Account,
  DoctorAccount,
  PatientAccount
} from '../../../models/account.model/account.model-module';
import { ApiResponse } from '../../../models/api.model/api.model-module';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly apiUrl = 'http://localhost:3001/api/admin';

  constructor(private http: HttpClient) {}

  // 1. Lấy toàn bộ danh sách tài khoản (Bệnh nhân, Bác sĩ, v.v.)
  getAllUsers(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.apiUrl}/accounts`);
  }

  // 2. Lấy thông tin chi tiết của 1 tài khoản theo ID (Hỗ trợ trả về Account chuẩn, PatientAccount hoặc DoctorAccount)
  getAccountDetails(accountId: number): Observable<Account | PatientAccount | DoctorAccount> {
    return this.http.get<Account | PatientAccount | DoctorAccount>(
      `${this.apiUrl}/accounts/${accountId}`
    );
  }

  // 3. Sửa đổi trạng thái tài khoản sử dụng Union Type chính xác từ model ('Chờ xác nhận' | 'Đang hoạt động' | 'Khoá' | 'Ngừng hoạt động')
  updateAccountStatus(
    accountId: number, 
    newStatus: 'Chờ xác nhận' | 'Đang hoạt động' | 'Khoá' | 'Ngừng hoạt động'
  ): Observable<ApiResponse<Account>> {
    return this.http.patch<ApiResponse<Account>>(
      `${this.apiUrl}/accounts/${accountId}/status`,
      { account_status: newStatus }
    );
  }
}