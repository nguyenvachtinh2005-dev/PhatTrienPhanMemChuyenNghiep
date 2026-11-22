const db = require('../config/db');

// Lấy danh sách tài khoản (Trừ tài khoản ADMIN)
const getAccounts = async () => {
    const [accounts] = await db.execute(`
        SELECT
            id,
            fullname,
            email,
            phone,
            role,
            address,
            account_status
        FROM Users
        WHERE role != 'ADMIN'
    `);

    return accounts;
};

// Lấy thông tin một tài khoản theo ID
const getAccountById = async (id) => {
    const [accounts] = await db.execute(
        `SELECT
            id,
            fullname,
            email,
            phone,
            role,
            address,
            account_status
        FROM Users
        WHERE id = ?`,
        [id]
    );

    return accounts[0] || null;
};

// Cập nhật trạng thái tài khoản
const updateAccountStatus = async (id, accountStatus) => {
    if (!['Chờ xác nhận', 'Đang hoạt động', 'Khoá', 'Ngừng hoạt động'].includes(account_status)) {
        throw new Error('Trạng thái tài khoản không hợp lệ');
    }
    const [result] = await db.execute(
        `UPDATE Users
         SET account_status = ?
         WHERE id = ?`,
        [accountStatus, id]
    );

    return result.affectedRows;
};

module.exports = {
    getAccounts,
    getAccountById,
    updateAccountStatus
};