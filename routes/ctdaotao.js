const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Lấy tất cả chương trình đào tạo
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query(`
            SELECT ct.*, k.tenkhoa, mh.tenmh 
            FROM ctdaotao ct 
            LEFT JOIN khoa k ON ct.mskhoa = k.mskhoa 
            LEFT JOIN monhoc mh ON ct.msmh = mh.msmh 
            ORDER BY ct.mskhoa, ct.khoahoc, ct.msmh
        `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy chương trình đào tạo:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy chương trình đào tạo theo khoa và khóa học
router.get('/khoa/:mskhoa/khoahoc/:khoahoc', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .input('khoahoc', sql.VarChar, req.params.khoahoc)
            .query(`
                SELECT ct.*, k.tenkhoa, mh.tenmh 
                FROM ctdaotao ct 
                LEFT JOIN khoa k ON ct.mskhoa = k.mskhoa 
                LEFT JOIN monhoc mh ON ct.msmh = mh.msmh 
                WHERE ct.mskhoa = @mskhoa AND ct.khoahoc = @khoahoc 
                ORDER BY ct.msmh
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy chương trình đào tạo:', err);
        res.status(500).json({ error: err.message });
    }
});

// Thêm môn học vào chương trình đào tạo
router.post('/', async (req, res) => {
    try {
        const { mskhoa, khoahoc, msmh } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mskhoa', sql.VarChar, mskhoa)
            .input('khoahoc', sql.VarChar, khoahoc)
            .input('msmh', sql.VarChar, msmh)
            .query('INSERT INTO ctdaotao (mskhoa, khoahoc, msmh) VALUES (@mskhoa, @khoahoc, @msmh)');
        
        res.json({ success: true, message: 'Thêm môn học vào chương trình đào tạo thành công' });
    } catch (err) {
        console.error('Lỗi khi thêm chương trình đào tạo:', err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa môn học khỏi chương trình đào tạo
router.delete('/:mskhoa/:khoahoc/:msmh', async (req, res) => {
    try {
        const pool = await getConnection();
        
        await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .input('khoahoc', sql.VarChar, req.params.khoahoc)
            .input('msmh', sql.VarChar, req.params.msmh)
            .query('DELETE FROM ctdaotao WHERE mskhoa = @mskhoa AND khoahoc = @khoahoc AND msmh = @msmh');
        
        res.json({ success: true, message: 'Xóa môn học khỏi chương trình đào tạo thành công' });
    } catch (err) {
        console.error('Lỗi khi xóa chương trình đào tạo:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
