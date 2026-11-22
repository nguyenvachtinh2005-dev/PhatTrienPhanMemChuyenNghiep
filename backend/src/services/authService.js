const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// =====================================
// TẠO JWT TOKEN
// =====================================
const generateToken = (user) => {
    if (!process.env.JWT_SECRET) {
        throw new Error('Chưa cấu hình JWT_SECRET trong file .env');
    }

    return jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );
};

// =====================================
// HÀM HỖ TRỢ KIỂM TRA EMAIL & SĐT TRÙNG
// =====================================
const checkDuplicateCredentials = async (connection, email, phone) => {
    const [existingAccount] = await connection.query(
        'SELECT id FROM Account WHERE account = ? LIMIT 1',
        [email]
    );
    if (existingAccount.length > 0) {
        const error = new Error('Email đã được sử dụng');
        error.statusCode = 409;
        throw error;
    }

    if (phone) {
        const [existingPhone] = await connection.query(
            'SELECT id FROM Users WHERE phone = ? LIMIT 1',
            [phone]
        );
        if (existingPhone.length > 0) {
            const error = new Error('Số điện thoại đã được sử dụng');
            error.statusCode = 409;
            throw error;
        }
    }
};

// =====================================
// 1. ĐĂNG KÝ BỆNH NHÂN
// =====================================
const registerPatient = async (patientData) => {
    const {
        fullname,
        email,
        password,
        phone,
        gender,
        address,
        insurance_code,
        insurance_expiry_date,
        insurance_status
    } = patientData;

    const normalizedName = fullname.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone ? phone.trim() : null;
    const normalizedAddress = address ? address.trim() : null;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        await checkDuplicateCredentials(connection, normalizedEmail, normalizedPhone);

        // Tạo Account & lấy ID gốc
        const hashedPassword = await bcrypt.hash(password, 10);
        const [accountResult] = await connection.query(
            `INSERT INTO Account (account, password) VALUES (?, ?)`,
            [normalizedEmail, hashedPassword]
        );
        const sharedId = accountResult.insertId;

        // Tạo Users dùng chung sharedId
        await connection.query(
            `INSERT INTO Users (id, fullname, email, phone, role, address, account_status)
             VALUES (?, ?, ?, ?, 'PATIENT', ?, 'Đang hoạt động')`,
            [sharedId, normalizedName, normalizedEmail, normalizedPhone, normalizedAddress]
        );

        // Lưu thông tin BHYT nếu có
        if (insurance_code && insurance_code.trim() !== '') {
            const status = insurance_status || 'Đang hoạt động';
            await connection.query(
                `INSERT INTO HealthInsuranceProfile (id, insurance_code, issue_date, expiry_date, status)
                 VALUES (?, ?, ?, ?, ?)`,
                [sharedId, insurance_code.trim(), insurance_issue_date || null, insurance_expiry_date || null, status]
            );
        }

        await connection.commit();
        connection.release();

        return {
            id: sharedId,
            fullname: normalizedName,
            email: normalizedEmail,
            phone: normalizedPhone,
            gender: gender || null,
            role: 'PATIENT',
            address: normalizedAddress,
            account_status: 'Đang hoạt động'
        };
    } catch (error) {
        await connection.rollback();
        connection.release();
        throw error;
    }
};

// =====================================
// 2. ĐĂNG KÝ BÁC SĨ
// =====================================
const registerDoctor = async (doctorData) => {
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
        certificate_issue_date,
        certificate_expiry_date,
        certificate_status
    } = doctorData;

    const normalizedName = fullname.trim();
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone ? phone.trim() : null;
    const normalizedAddress = address ? address.trim() : null;

    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        await checkDuplicateCredentials(connection, normalizedEmail, normalizedPhone);

        // Tạo Account & lấy ID gốc
        const hashedPassword = await bcrypt.hash(password, 10);
        const [accountResult] = await connection.query(
            `INSERT INTO Account (account, password) VALUES (?, ?)`,
            [normalizedEmail, hashedPassword]
        );
        const sharedId = accountResult.insertId;

        // Tạo Users dùng chung sharedId (Chờ xác nhận)
        await connection.query(
            `INSERT INTO Users (id, fullname, email, phone, role, gender, address, account_status)
             VALUES (?, ?, ?, ?, 'DOCTOR', ?, ?, 'Chờ xác nhận')`,
            [sharedId, normalizedName, normalizedEmail, normalizedPhone, gender || null, normalizedAddress]
        );

        // Tạo hồ sơ chuyên môn
        await connection.query(
            `INSERT INTO DoctorProfessionalProfile (id, specialty, experience_years)
             VALUES (?, ?, ?)`,
            [sharedId, specialty ? specialty.trim() : null, experience_years || 0]
        );

        // Lưu thông tin bằng cấp nếu có
        if (degree_code && degree_title) {
            await connection.query(
                `INSERT INTO Degree (doctor_id, degree_code, degree_title, issue_date)
                 VALUES (?, ?, ?, ?)`,
                [sharedId, degree_code.trim(), degree_title.trim(), degree_issue_date || null]
            );
        }

        // Lưu thông tin chứng chỉ hành nghề nếu có
        if (certificate_code) {
            await connection.query(
                `INSERT INTO PracticeCertificate (doctor_id, certificate_code, issue_date, expiry_date, status)
                 VALUES (?, ?, ?, ?, ?)`,
                [sharedId, certificate_code.trim(), certificate_issue_date || null, certificate_expiry_date || null, certificate_status || 'Còn hạn']
            );
        }

        await connection.commit();
        connection.release();

        return {
            id: sharedId,
            fullname: normalizedName,
            email: normalizedEmail,
            phone: normalizedPhone,
            gender: gender || null,
            role: 'DOCTOR',
            address: normalizedAddress,
            account_status: 'Chờ xác nhận'
        };
    } catch (error) {
        await connection.rollback();
        connection.release();
        throw error;
    }
};

// =====================================
// 3. ĐĂNG NHẬP (Chỉ lấy thông tin chung)
// =====================================
const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    // Tìm trong bảng Account
    const [accounts] = await db.query(
        `SELECT id, account, password FROM Account WHERE account = ? LIMIT 1`,
        [normalizedEmail]
    );

    if (accounts.length === 0) {
        const error = new Error('Email hoặc mật khẩu không chính xác');
        error.statusCode = 401;
        throw error;
    }

    const accountRecord = accounts[0];

    // Đối chiếu mật khẩu bcrypt
    const isMatch = await bcrypt.compare(password, accountRecord.password);
    if (!isMatch) {
        const error = new Error('Email hoặc mật khẩu không chính xác');
        error.statusCode = 401;
        throw error;
    }

    // Lấy thông tin chung Users
    const [users] = await db.query(
        `SELECT id, fullname, email, phone, role, address, account_status
         FROM Users
         WHERE id = ?
         LIMIT 1`,
        [accountRecord.id]
    );

    if (users.length === 0) {
        const error = new Error('Không tìm thấy thông tin chi tiết người dùng');
        error.statusCode = 404;
        throw error;
    }

    const user = users[0];

    // Kiểm tra trạng thái hoạt động
    if (user.account_status !== 'Đang hoạt động') {
        const error = new Error('Tài khoản hiện không hoạt động, đang chờ xác nhận hoặc đã bị khóa');
        error.statusCode = 403;
        throw error;
    }

    // Tạo JWT Token chỉ mang id và role
    const token = generateToken(user);

    return {
        token,
        user: {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            phone: user.phone,
            gender: user.gender,
            role: user.role,
            address: user.address,
            account_status: user.account_status
        }
    };
};

// =====================================
// EXPORT
// =====================================
module.exports = {
    registerPatient,
    registerDoctor,
    login
};