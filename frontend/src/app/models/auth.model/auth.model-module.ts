import { Account } from '../account.model/account.model-module';

export interface PatientRegisterRequest {
  fullname: string;
  email: string;
  password: string;
  phone: string | null;
  gender: 'Nam' | 'Nữ' | 'Khác';
  role: 'PATIENT';
  address?: string;
  insurance_code?: string;
  issue_date?: string;
  expiry_date?: string;
}

export interface DoctorRegisterRequest {
  fullname: string;
  email: string;
  password: string;
  phone: string | null;
  gender: 'Nam' | 'Nữ' | 'Khác';
  role: 'DOCTOR';
  address?: string;
  specialty: string;
  experience_years: number;
  degree_code: string;
  degree_title: string;
  degree_issue_date: string;
  certificate_code: string;
  cert_issue_date: string;
  cert_expiry_date: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginData {
  token: string;
  user: Account;
}