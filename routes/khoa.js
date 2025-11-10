const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Lấy tất cả khoa
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query('SELECT * FROM khoa ORDER BY mskhoa');
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy danh sách khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy khoa theo mã
router.get('/:mskhoa', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .query('SELECT * FROM khoa WHERE mskhoa = @mskhoa');
        
        if (result.recordset.length > 0) {
            res.json(result.recordset[0]);
        } else {
            res.status(404).json({ error: 'Không tìm thấy khoa' });
        }
    } catch (err) {
        console.error('Lỗi khi lấy thông tin khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Tìm kiếm khoa
router.get('/search/:keyword', async (req, res) => {
    try {
        const pool = await getConnection();
        const keyword = `%${req.params.keyword}%`;
        const result = await pool.request()
            .input('keyword', sql.VarChar, keyword)
            .query('SELECT * FROM khoa WHERE mskhoa LIKE @keyword OR tenkhoa LIKE @keyword ORDER BY mskhoa');
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi tìm kiếm khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Thêm khoa mới
router.post('/', async (req, res) => {
    try {
        const { mskhoa, tenkhoa } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mskhoa', sql.VarChar, mskhoa)
            .input('tenkhoa', sql.NVarChar, tenkhoa)
            .query('INSERT INTO khoa (mskhoa, tenkhoa) VALUES (@mskhoa, @tenkhoa)');
        
        res.json({ success: true, message: 'Thêm khoa thành công' });
    } catch (err) {
        console.error('Lỗi khi thêm khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Cập nhật khoa
router.put('/:mskhoa', async (req, res) => {
    try {
        const { tenkhoa } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .input('tenkhoa', sql.NVarChar, tenkhoa)
            .query('UPDATE khoa SET tenkhoa = @tenkhoa WHERE mskhoa = @mskhoa');
        
        res.json({ success: true, message: 'Cập nhật khoa thành công' });
    } catch (err) {
        console.error('Lỗi khi cập nhật khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa khoa
router.delete('/:mskhoa', async (req, res) => {
    try {
        const pool = await getConnection();
        
        await pool.request()
            .input('mskhoa', sql.VarChar, req.params.mskhoa)
            .query('DELETE FROM khoa WHERE mskhoa = @mskhoa');
        
        res.json({ success: true, message: 'Xóa khoa thành công' });
    } catch (err) {
        console.error('Lỗi khi xóa khoa:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
