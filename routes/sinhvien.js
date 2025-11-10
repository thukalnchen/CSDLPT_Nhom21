const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Lấy tất cả sinh viên
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query(`
            SELECT sv.*, k.tenkhoa 
            FROM sinhvien sv 
            LEFT JOIN khoa k ON sv.mskhoa = k.mskhoa 
            ORDER BY sv.mssv
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy danh sách sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy sinh viên theo mã
router.get('/:mssv', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .query(`
                SELECT sv.*, k.tenkhoa 
                FROM sinhvien sv 
                LEFT JOIN khoa k ON sv.mskhoa = k.mskhoa 
                WHERE sv.mssv = @mssv
            `);
        
        if (result.recordset.length > 0) {
            res.json(result.recordset[0]);
        } else {
            res.status(404).json({ error: 'Không tìm thấy sinh viên' });
        }
    } catch (err) {
        console.error('Lỗi khi lấy thông tin sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy sinh viên theo khoa
router.get('/khoa/:mskhoa', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .query(`
                SELECT sv.*, k.tenkhoa 
                FROM sinhvien sv 
                LEFT JOIN khoa k ON sv.mskhoa = k.mskhoa 
                WHERE sv.mskhoa = @mskhoa 
                ORDER BY sv.mssv
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy sinh viên theo khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Tìm kiếm sinh viên
router.get('/search/:keyword', async (req, res) => {
    try {
        const pool = await getConnection();
        const keyword = `%${req.params.keyword}%`;
        const result = await pool.request()
            .input('keyword', sql.VarChar, keyword)
            .query(`
                SELECT sv.*, k.tenkhoa 
                FROM sinhvien sv 
                LEFT JOIN khoa k ON sv.mskhoa = k.mskhoa 
                WHERE sv.mssv LIKE @keyword OR sv.hoten LIKE @keyword 
                ORDER BY sv.mssv
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi tìm kiếm sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Thêm sinh viên mới
router.post('/', async (req, res) => {
    try {
        const { mssv, hoten, mskhoa, khoahoc } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, mssv)
            .input('hoten', sql.NVarChar, hoten)
            .input('mskhoa', sql.VarChar, mskhoa)
            .input('khoahoc', sql.VarChar, khoahoc)
            .query('INSERT INTO sinhvien (mssv, hoten, mskhoa, khoahoc) VALUES (@mssv, @hoten, @mskhoa, @khoahoc)');
        
        res.json({ success: true, message: 'Thêm sinh viên thành công' });
    } catch (err) {
        console.error('Lỗi khi thêm sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Cập nhật sinh viên
router.put('/:mssv', async (req, res) => {
    try {
        const { hoten, mskhoa, khoahoc } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .input('hoten', sql.NVarChar, hoten)
            .input('mskhoa', sql.VarChar, mskhoa)
            .input('khoahoc', sql.VarChar, khoahoc)
            .query('UPDATE sinhvien SET hoten = @hoten, mskhoa = @mskhoa, khoahoc = @khoahoc WHERE mssv = @mssv');
        
        res.json({ success: true, message: 'Cập nhật sinh viên thành công' });
    } catch (err) {
        console.error('Lỗi khi cập nhật sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa sinh viên
router.delete('/:mssv', async (req, res) => {
    try {
        const pool = await getConnection();
        
        await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .query('DELETE FROM sinhvien WHERE mssv = @mssv');
        
        res.json({ success: true, message: 'Xóa sinh viên thành công' });
    } catch (err) {
        console.error('Lỗi khi xóa sinh viên:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
