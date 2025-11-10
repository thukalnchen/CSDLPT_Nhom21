const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Lấy tất cả đăng ký
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query(`
            SELECT dk.*, sv.hoten, mh.tenmh 
            FROM dangky dk 
            LEFT JOIN sinhvien sv ON dk.mssv = sv.mssv 
            LEFT JOIN monhoc mh ON dk.msmon = mh.msmh 
            ORDER BY dk.mssv, dk.msmon
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy danh sách đăng ký:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy đăng ký theo sinh viên
router.get('/sinhvien/:mssv', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .query(`
                SELECT dk.*, sv.hoten, mh.tenmh 
                FROM dangky dk 
                LEFT JOIN sinhvien sv ON dk.mssv = sv.mssv 
                LEFT JOIN monhoc mh ON dk.msmon = mh.msmh 
                WHERE dk.mssv = @mssv 
                ORDER BY dk.msmon
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy đăng ký của sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy đăng ký theo môn học
router.get('/monhoc/:msmon', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('msmon', sql.VarChar, req.params.msmon)
            .query(`
                SELECT dk.*, sv.hoten, mh.tenmh 
                FROM dangky dk 
                LEFT JOIN sinhvien sv ON dk.mssv = sv.mssv 
                LEFT JOIN monhoc mh ON dk.msmon = mh.msmh 
                WHERE dk.msmon = @msmon 
                ORDER BY dk.mssv
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy đăng ký theo môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Thêm đăng ký mới
router.post('/', async (req, res) => {
    try {
        const { mssv, msmon, diemthi } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, mssv)
            .input('msmon', sql.VarChar, msmon)
            .input('diemthi', sql.Decimal(3, 1), diemthi || null)
            .query('INSERT INTO dangky (mssv, msmon, diemthi) VALUES (@mssv, @msmon, @diemthi)');
        
        res.json({ success: true, message: 'Đăng ký môn học thành công' });
    } catch (err) {
        console.error('Lỗi khi đăng ký môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Cập nhật điểm thi
router.put('/:mssv/:msmon', async (req, res) => {
    try {
        const { diemthi } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .input('msmon', sql.VarChar, req.params.msmon)
            .input('diemthi', sql.Decimal(3, 1), diemthi)
            .query('UPDATE dangky SET diemthi = @diemthi WHERE mssv = @mssv AND msmon = @msmon');
        
        res.json({ success: true, message: 'Cập nhật điểm thi thành công' });
    } catch (err) {
        console.error('Lỗi khi cập nhật điểm thi:', err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa đăng ký
router.delete('/:mssv/:msmon', async (req, res) => {
    try {
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .input('msmon', sql.VarChar, req.params.msmon)
            .query('DELETE FROM dangky WHERE mssv = @mssv AND msmon = @msmon');
        
        res.json({ success: true, message: 'Xóa đăng ký thành công' });
    } catch (err) {
        console.error('Lỗi khi xóa đăng ký:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
