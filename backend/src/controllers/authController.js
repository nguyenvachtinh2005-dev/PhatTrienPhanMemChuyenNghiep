const authService = require('../services/authService');

// =====================================
// API ĐĂNG KÝ BỆNH NHÂN
// =====================================
const registerPatient = async (req, res) => {
    try {
        const {
            fullname,
            email,
            password,
            phone,
            gender,
            address,
            insurance_code,
            issue_date,
            expiry_date
        } = req.body;

        // Kiểm tra dữ liệu bắt buộc chung
        if (!fullname || !fullname.trim() || !email || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập họ tên, email và mật khẩu'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Email không hợp lệ'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu phải có ít nhất 8 ký tự'
            });
        }

        let insurance_status = 'Đang hoạt động';
        if (expiry_date && new Date() > new Date(expiry_date)) {
            insurance_status = 'Hết hạn';
        }

        const result = await authService.registerPatient({
            fullname,
            email,
            password,
            address,
            phone,
            gender,
            insurance_code,
            insurance_issue_date: issue_date,
            insurance_expiry_date: expiry_date,
            insurance_status
        });

        return res.status(201).json({
            success: true,
            message: 'Đăng ký tài khoản bệnh nhân thành công!',
            data: result
        });

    } catch (error) {
        console.error('Register Patient Error:', error.message);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : 'Lỗi máy chủ khi đăng ký tài khoản bệnh nhân'
        });
    }
};


// =====================================
// API ĐĂNG KÝ BÁC SĨ
// =====================================
const registerDoctor = async (req, res) => {
    try {
        const {
            fullname,
            email,
            password,
            phone,
            gender,
            address,
            specialty,
            experience_years,
            degree_code,
            degree_title,
            degree_issue_date,
            certificate_code,
            cert_issue_date,
            cert_expiry_date
        } = req.body;

        // Kiểm tra dữ liệu bắt buộc chung
        if (!fullname || !fullname.trim() || !email || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập họ tên, email và mật khẩu'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Email không hợp lệ'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Mật khẩu phải có ít nhất 8 ký tự'
            });
        }

        let certificate_status = 'Còn hạn';
        if (cert_expiry_date && new Date() > new Date(cert_expiry_date)) {
            certificate_status = 'Hết hạn';
        }

        const result = await authService.registerDoctor({
            fullname,
            email,
            password,
            phone,
            gender,
            address,
            specialty,
            experience_years,
            degree_code,
            degree_title,
            degree_issue_date,
            certificate_code,
            certificate_issue_date: cert_issue_date,
            certificate_expiry_date: cert_expiry_date,
            certificate_status
        });

        return res.status(201).json({
            success: true,
            message: 'Đăng ký tài khoản bác sĩ thành công (Chờ xác nhận)!',
            data: result
        });

    } catch (error) {
        console.error('Register Doctor Error:', error.message);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : 'Lỗi máy chủ khi đăng ký tài khoản bác sĩ'
        });
    }
};


// =====================================
// API ĐĂNG NHẬP
// =====================================
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !email.trim() || !password) {
            return res.status(400).json({
                success: false,
                message: 'Vui lòng nhập email và mật khẩu'
            });
        }

        const result = await authService.login(email, password);

        return res.status(200).json({
            success: true,
            message: 'Đăng nhập thành công',
            data: result
        });

    } catch (error) {
        console.error('Login error:', error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : 'Lỗi máy chủ khi đăng nhập'
        });
    }
};

module.exports = {
    registerPatient,
    registerDoctor,
    login
};