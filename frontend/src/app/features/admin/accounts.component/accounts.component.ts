
import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service/auth.service';
import { InforService } from '../../../core/services/infor.service/infor.service';
import { AdminService } from '../services/admin.service';
import { Account } from '../../../models/account.model/account.model-module';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './accounts.component.html',
  styleUrl: './accounts.component.css'
})
export class AccountComponent implements OnInit {

  private readonly apiUrl = 'http://localhost:3001/api/admin/accounts';

  account: Account | null = null;

  accounts: Account[] = [];
  filteredAccounts: Account[] = [];

  searchText = '';
  selectedRole = '';
  selectedStatus = '';

  isLoading = false;
  isUpdating = false;

  successMessage = '';
  errorMessage = '';

  selectedAccount: Account | null = null;

  // PHÂN TRANG
  currentPage = 1;
  pageSize = 10;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private router: Router,
    private inforService: InforService,
    private adminService: AdminService,
    private cdr: ChangeDetectorRef
  ) {
    this.accounts = this.inforService.getAccount() ? [this.inforService.getAccount()!] : [];
  }

  ngOnInit(): void {
    this.loadAccounts();
  }

  // HEADER XÁC THỰC
  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  // TẢI DANH SÁCH TÀI KHOẢN
  loadAccounts(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.adminService.getAllUsers().subscribe({
      next: (accounts) => {
        this.accounts = accounts;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Lỗi tải danh sách tài khoản:', error);
        this.isLoading = false;
        this.errorMessage = 'Không thể tải danh sách tài khoản.';
      }
    });
  }

  // TÌM KIẾM VÀ LỌC TÀI KHOẢN
  applyFilters(): void {
    const keyword = this.searchText.trim().toLowerCase();

    this.filteredAccounts = this.accounts.filter(account => {

      const matchesKeyword =
        !keyword ||
        account.fullname?.toLowerCase().includes(keyword) ||
        account.email?.toLowerCase().includes(keyword) ||
        account.phone?.toLowerCase().includes(keyword) ||
        String(account.id).includes(keyword);

      const matchesRole =
        !this.selectedRole ||
        account.role === this.selectedRole;

      const matchesStatus =
        !this.selectedStatus ||
        account.account_status === this.selectedStatus;

      return matchesKeyword && matchesRole && matchesStatus;
    });

    this.currentPage = 1;
  }

  // DANH SÁCH HIỂN THỊ TRÊN TRANG HIỆN TẠI
  get paginatedAccounts(): Account[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredAccounts.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  // TỔNG SỐ TRANG
  get totalPages(): number {
    return Math.ceil(this.filteredAccounts.length / this.pageSize);
  }

  // CHUYỂN TRANG
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) {
      return;
    }

    this.currentPage = page;
  }

  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  // XÓA BỘ LỌC
  resetFilters(): void {
    this.searchText = '';
    this.selectedRole = '';
    this.selectedStatus = '';

    this.applyFilters();
  }

  // XEM CHI TIẾT TÀI KHOẢN
  viewAccount(account: Account): void {
    this.selectedAccount = account;
  }

  closeDetails(): void {
    this.selectedAccount = null;
  }

  // KHÓA / MỞ KHÓA TÀI KHOẢN
  changeAccountStatus(account: Account): void {
    const newStatus =
      account.account_status === 'Khoá'
        ? 'Đang hoạt động'
        : 'Khoá';

    const action =
      newStatus === 'Khoá' ? 'khóa' : 'mở khóa';

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn ${action} tài khoản "${account.fullname}" không?`
    );

    if (!confirmed) return;

    this.isUpdating = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.adminService.updateAccountStatus(account.id, newStatus).subscribe({
      next: (response) => {
        account.account_status = newStatus;

        this.applyFilters();

        this.successMessage =
          response.message ||
          (newStatus === 'Khoá'
            ? 'Khóa tài khoản thành công!'
            : 'Mở khóa tài khoản thành công!');

        this.isUpdating = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Lỗi cập nhật trạng thái:', error);

        this.errorMessage =
          error.error?.message ||
          'Không thể cập nhật trạng thái tài khoản.';

        this.isUpdating = false;
        this.cdr.detectChanges();
      }
    });
  }

  // TÊN VAI TRÒ
  getRoleLabel(role: string): string {
    switch (role) {
      case 'PATIENT':
        return 'Bệnh nhân';

      case 'DOCTOR':
        return 'Bác sĩ';

      case 'ADMIN':
        return 'Quản trị viên';

      default:
        return role;
    }
  }

  // TÊN TRẠNG THÁI
  getStatusLabel(status: string): string {
    return status;
  }

  // CHUYỂN TRẠNG THÁI SANG NGỪNG HOẠT ĐỘNG
  deactivateAccount(account: Account): void {
    if (account.role === 'ADMIN') {
      this.errorMessage = 'Không thể thay đổi trạng thái tài khoản quản trị viên.';
      return;
    }

    if (account.account_status === 'Ngừng hoạt động') {
      this.errorMessage = 'Tài khoản này đã ở trạng thái ngừng hoạt động.';
      return;
    }

    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn chuyển tài khoản "${account.fullname}" sang trạng thái "Ngừng hoạt động" không?`
    );

    if (!confirmed) return;

    this.isUpdating = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.adminService.updateAccountStatus(account.id, 'Ngừng hoạt động').subscribe({
      next: (response) => {
        const newStatus = 'Ngừng hoạt động';
        account.account_status = newStatus;
        
        this.selectedAccount = null;
        this.applyFilters();

        this.successMessage = response.message || 'Đã chuyển trạng thái tài khoản sang ngừng hoạt động thành công!';
        this.isUpdating = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Lỗi thay đổi trạng thái:', error);

        this.errorMessage =
          error.error?.message || 'Không thể thay đổi trạng thái tài khoản.';

        this.isUpdating = false;
        this.cdr.detectChanges();
      }
    });
  }
}
