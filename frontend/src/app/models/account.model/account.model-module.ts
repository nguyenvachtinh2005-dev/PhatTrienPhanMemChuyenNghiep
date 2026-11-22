// 1. Thông tin chung của tài khoản
export interface Account {
  id: number;
  fullname: string;
  email: string;
  phone: string | null;
  gender: 'Nam' | 'Nữ' | 'Khác';
  role: 'PATIENT' | 'DOCTOR' | 'ADMIN';
  address?: string;
  account_status: 'Chờ xác nhận' | 'Đang hoạt động' | 'Khoá' | 'Ngừng hoạt động';
}

// ================= THÔNG TIN BỆNH NHÂN =================
// Hồ sơ bảo hiểm y tế
export interface HealthInsuranceProfile {
  insurance_code: string;                             // Mã số BHYT
  issue_date: string;                                 // Ngày cấp
  expiry_date: string;                                // Ngày hết hạn
  status: 'Đang hoạt động' | 'Hết hạn';               // Trạng thái BHYT
}

export interface PatientAccount extends Account {
  insurance_profile?: HealthInsuranceProfile;
}

// ================= THÔNG TIN BÁC SĨ =================
// Bằng cấp
export interface Degree {
  degree_code: string;          // Mã số bằng
  degree_title: string;         // Học vị / Tên bằng cấp
  issue_date: string;           // Ngày cấp
}

// Chứng chỉ hành nghề
export interface PracticeCertificate {
  certificate_code: string;                    // Mã số chứng chỉ
  issue_date: string;                          // Ngày cấp
  expiry_date: string;                         // Ngày hết hạn
  status: 'Còn hạn' | 'Hết hạn';               // Trạng thái chứng chỉ
}

// Hồ sơ chuyên môn của bác sĩ
export interface DoctorProfessionalProfile {
  specialty: string;            // Chuyên khoa
  experience_years: number;     // Kinh nghiệm làm việc (số năm)
  degree: Degree;            // Danh sách bằng cấp
  certificate: PracticeCertificate; // Danh sách chứng chỉ hành nghề
}

export interface DoctorAccount extends Account {
  professional_profile?: DoctorProfessionalProfile;
}