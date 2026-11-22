import { Injectable } from '@angular/core';
import { Account } from '../../../models/account.model/account.model-module';

@Injectable({
  providedIn: 'root'
})
export class InforService {

  constructor() {}

  // Lấy thông tin tài khoản của user đang đăng nhập từ localStorage (Dùng chung toàn hệ thống)
  getAccount(): Account | null {
    const account = localStorage.getItem('account');
    return account ? (JSON.parse(account) as Account) : null;
  }
}
