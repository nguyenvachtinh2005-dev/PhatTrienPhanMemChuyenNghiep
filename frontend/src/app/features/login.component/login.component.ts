import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service/auth.service';
import { PasswordInputComponent } from '../../shared/components/password-input/password-input.component'; // Import shared component

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    PasswordInputComponent // Đưa vào imports
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Gửi dữ liệu đăng nhập cơ bản (chỉ lấy email và password)
    const { email, password } = this.loginForm.value;

    this.authService.login({ email, password }).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.cdr.detectChanges(); 

        const role = response.data.user.role;

        if (role === 'ADMIN') {
          this.router.navigate(['/admin'], {
            state: { loginSuccess: 'Đăng nhập thành công! Chào mừng bạn đến với trang quản trị HealBooking.' }
          });
        } else if (role === 'DOCTOR') {
          this.router.navigate(['/doctor'], {
            state: { loginSuccess: 'Đăng nhập thành công! Chào mừng bác sĩ đến với HealBooking.' }
          });
        } else if (role === 'PATIENT') {
          this.router.navigate(['/patient'], {
            state: { loginSuccess: 'Đăng nhập thành công! Chào mừng bạn đến với HealBooking.' }
          });
        } else {
          this.authService.logout();
          this.errorMessage = 'Vai trò tài khoản không hợp lệ!';
          this.cdr.detectChanges();
        }
      },

      error: (error) => {
        this.isLoading = false;
        this.errorMessage =
          error.error?.message ||
          'Email hoặc mật khẩu không chính xác!';
        this.cdr.detectChanges();
      }
    });
  }
}