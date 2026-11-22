import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service/auth.service';
import {
  PatientRegisterRequest,
  DoctorRegisterRequest
} from '../../models/auth.model/auth.model-module';
import { PasswordInputComponent } from '../../shared/components/password-input/password-input.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PasswordInputComponent],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent implements OnInit {

  role: 'PATIENT' | 'DOCTOR' | null = null;

  loading = false;
  errorMessage = '';
  successMessage = '';

  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.registerForm = this.fb.group({
      fullname: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      phone: [''],
      gender: ['Nam', Validators.required],
      address: [''],

      // Thông tin BHYT bệnh nhân
      insurance_code: [''],
      issue_date: [''],
      expiry_date: [''],

      // Thông tin chuyên môn bác sĩ
      specialty: [''],
      experience_years: [0],
      degree_code: [''],
      degree_title: [''],
      degree_issue_date: [''],
      certificate_code: [''],
      cert_issue_date: [''],
      cert_expiry_date: ['']
    });
  }

  ngOnInit(): void {
    this.route.data.subscribe(data => {
      const selectedRole = data['role'];

      this.role =
        selectedRole === 'PATIENT' || selectedRole === 'DOCTOR'
          ? selectedRole
          : null;

      this.errorMessage = '';
      this.successMessage = '';
    });
  }

  // Kiểm tra mật khẩu xác nhận
  isPasswordMismatch(): boolean {
    const password = this.registerForm.get('password')?.value;
    const confirmPassword = this.registerForm.get('confirmPassword')?.value;

    return !!confirmPassword && password !== confirmPassword;
  }

  private buildPatientPayload(): PatientRegisterRequest {
    const v = this.registerForm.value;
    const hasInsurance = Boolean(v.insurance_code?.trim());

    return {
      fullname: v.fullname.trim(),
      email: v.email.trim(),
      password: v.password,
      phone: v.phone?.trim() || null,
      gender: v.gender,
      role: 'PATIENT',
      address: v.address?.trim() || undefined,
      ...(hasInsurance && {
        insurance_code: v.insurance_code.trim(),
        issue_date: v.issue_date || '',
        expiry_date: v.expiry_date || ''
      })
    };
  }

  private buildDoctorPayload(): DoctorRegisterRequest {
    const v = this.registerForm.value;

    return {
      fullname: v.fullname.trim(),
      email: v.email.trim(),
      password: v.password,
      phone: v.phone?.trim() || null,
      gender: v.gender,
      role: 'DOCTOR',
      address: v.address?.trim() || undefined,
      specialty: v.specialty?.trim() || '',
      experience_years: Number(v.experience_years) || 0,
      degree_code: v.degree_code?.trim() || '',
      degree_title: v.degree_title?.trim() || '',
      degree_issue_date: v.degree_issue_date || '',
      certificate_code: v.certificate_code?.trim() || '',
      cert_issue_date: v.cert_issue_date || '',
      cert_expiry_date: v.cert_expiry_date || ''
    };
  }

  // Đăng ký tài khoản
  onSubmit(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.role) {
      return;
    }

    if (this.registerForm.invalid || this.isPasswordMismatch()) {
      this.registerForm.markAllAsTouched();

      if (this.isPasswordMismatch()) {
        this.errorMessage = 'Mật khẩu xác nhận không khớp.';
      }

      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    if (this.role === 'PATIENT') {
      const payload = this.buildPatientPayload();

      this.authService.registerPatient(payload).subscribe({
        next: response => {
          this.loading = false;
          if (response.success) {
            this.successMessage = 'Đăng ký tài khoản bệnh nhân thành công!';
            alert('Đăng ký thành công!');
            this.router.navigate(['/login']);
          } else {
            this.errorMessage = response.message || 'Đăng ký không thành công.';
          }
          this.cdr.detectChanges();
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Có lỗi xảy ra khi đăng ký.';
          this.cdr.detectChanges();
        }
      });

    } else if (this.role === 'DOCTOR') {
      const payload = this.buildDoctorPayload();

      this.authService.registerDoctor(payload).subscribe({
        next: response => {
          this.loading = false;
          if (response.success) {
            this.successMessage = 'Đăng ký tài khoản bác sĩ thành công (Chờ xác nhận)!';
            alert('Đăng ký bác sĩ thành công!');
            this.router.navigate(['/login']);
          } else {
            this.errorMessage = response.message || 'Đăng ký không thành công.';
          }
          this.cdr.detectChanges();
        },
        error: (error: HttpErrorResponse) => {
          this.loading = false;
          this.errorMessage = error.error?.message || 'Có lỗi xảy ra khi đăng ký.';
          this.cdr.detectChanges();
        }
      });
    }
  }
}