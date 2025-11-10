const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Lấy tất cả môn học
router.get('/', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request().query('SELECT * FROM monhoc ORDER BY msmh');
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi lấy danh sách môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Lấy môn học theo mã
router.get('/:msmh', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('msmh', sql.VarChar, req.params.msmh)
            .query('SELECT * FROM monhoc WHERE msmh = @msmh');
        
        if (result.recordset.length > 0) {
            res.json(result.recordset[0]);
        } else {
            res.status(404).json({ error: 'Không tìm thấy môn học' });
        }
    } catch (err) {
        console.error('Lỗi khi lấy thông tin môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Tìm kiếm môn học
router.get('/search/:keyword', async (req, res) => {
    try {
        const pool = await getConnection();
        const keyword = `%${req.params.keyword}%`;
        const result = await pool.request()
            .input('keyword', sql.VarChar, keyword)
            .query('SELECT * FROM monhoc WHERE msmh LIKE @keyword OR tenmh LIKE @keyword ORDER BY msmh');
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi khi tìm kiếm môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Thêm môn học mới
router.post('/', async (req, res) => {
    try {
        const { msmh, tenmh } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('msmh', sql.VarChar, msmh)
            .input('tenmh', sql.NVarChar, tenmh)
            .query('INSERT INTO monhoc (msmh, tenmh) VALUES (@msmh, @tenmh)');
        
        res.json({ success: true, message: 'Thêm môn học thành công' });
    } catch (err) {
        console.error('Lỗi khi thêm môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Cập nhật môn học
router.put('/:msmh', async (req, res) => {
    try {
        const { tenmh } = req.body;
        const pool = await getConnection();
        
        await pool.request()
            .input('msmh', sql.VarChar, req.params.msmh)
            .input('tenmh', sql.NVarChar, tenmh)
            .query('UPDATE monhoc SET tenmh = @tenmh WHERE msmh = @msmh');
        
        res.json({ success: true, message: 'Cập nhật môn học thành công' });
    } catch (err) {
        console.error('Lỗi khi cập nhật môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

// Xóa môn học
router.delete('/:msmh', async (req, res) => {
    try {
        const pool = await getConnection();
        
        await pool.request()
            .input('msmh', sql.VarChar, req.params.msmh)
            .query('DELETE FROM monhoc WHERE msmh = @msmh');
        
        res.json({ success: true, message: 'Xóa môn học thành công' });
    } catch (err) {
        console.error('Lỗi khi xóa môn học:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
