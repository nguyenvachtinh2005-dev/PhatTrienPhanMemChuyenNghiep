const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');

// =====================================
// API ĐĂNG KÝ BỆNH NHÂN
// =====================================
router.post('/register/patient', authController.registerPatient);

// =====================================
// API ĐĂNG KÝ BÁC SĨ
// =====================================
router.post('/register/doctor', authController.registerDoctor);

// =====================================
// API ĐĂNG NHẬP (Dùng chung cho mọi Role)
// =====================================
router.post('/login', authController.login);

module.exports = router;