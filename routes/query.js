const express = require('express');
const router = express.Router();
const { getConnection, sql } = require('../config/database');

// Câu 1: Môn học và điểm của sinh viên đạt từ 5 trở lên
router.get('/cau1/:mssv', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .query(`
                SELECT mh.msmh, mh.tenmh, dk.diemthi
                FROM dangky dk
                INNER JOIN monhoc mh ON dk.msmon = mh.msmh
                WHERE dk.mssv = @mssv AND dk.diemthi >= 5
                ORDER BY dk.diemthi DESC
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi câu 1:', err);
        res.status(500).json({ error: err.message });
    }
});

// Câu 2: Các khóa học của khoa theo tên khoa
router.get('/cau2/:tenkhoa', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('tenkhoa', sql.NVarChar, req.params.tenkhoa)
            .query(`
                SELECT DISTINCT ct.khoahoc, k.mskhoa, k.tenkhoa
                FROM ctdaotao ct
                INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
                WHERE k.tenkhoa = @tenkhoa
                ORDER BY ct.khoahoc
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi câu 2:', err);
        res.status(500).json({ error: err.message });
    }
});

// Câu 3: Môn học còn thiếu để tốt nghiệp (môn chưa đạt)
router.get('/cau3/:mssv', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .input('mssv', sql.VarChar, req.params.mssv)
            .query(`
                SELECT mh.msmh, mh.tenmh,
                    CASE 
                        WHEN dk.diemthi IS NULL THEN N'Chưa thi'
                        WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
                        ELSE CAST(dk.diemthi AS NVARCHAR)
                    END as trangthai
                FROM sinhvien sv
                INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
                INNER JOIN monhoc mh ON ct.msmh = mh.msmh
                LEFT JOIN dangky dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
                WHERE sv.mssv = @mssv 
                    AND (dk.diemthi IS NULL OR dk.diemthi < 5)
                ORDER BY mh.msmh
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi câu 3:', err);
        res.status(500).json({ error: err.message });
    }
});

// Câu 4: Sinh viên đủ điều kiện tốt nghiệp
router.get('/cau4', async (req, res) => {
    try {
        const pool = await getConnection();
        const result = await pool.request()
            .query(`
                WITH SinhVienMonHoc AS (
                    -- Tổng số môn học trong CTĐT của mỗi sinh viên
                    SELECT sv.mssv, sv.hoten, k.tenkhoa, sv.khoahoc,
                        COUNT(ct.msmh) as tong_mon_ctdt
                    FROM sinhvien sv
                    INNER JOIN khoa k ON sv.mskhoa = k.mskhoa
                    INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
                    GROUP BY sv.mssv, sv.hoten, k.tenkhoa, sv.khoahoc
                ),
                SinhVienDat AS (
                    -- Số môn đạt (điểm >= 5) của mỗi sinh viên
                    SELECT sv.mssv,
                        COUNT(CASE WHEN dk.diemthi >= 5 THEN 1 END) as mon_dat
                    FROM sinhvien sv
                    INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
                    LEFT JOIN dangky dk ON sv.mssv = dk.mssv AND ct.msmh = dk.msmon
                    GROUP BY sv.mssv
                )
                -- So sánh: Sinh viên đạt đủ số môn = tổng môn CTĐT
                SELECT sm.mssv, sm.hoten, sm.tenkhoa, sm.khoahoc,
                    sm.tong_mon_ctdt as tong_mon,
                    ISNULL(sd.mon_dat, 0) as mon_dat
                FROM SinhVienMonHoc sm
                LEFT JOIN SinhVienDat sd ON sm.mssv = sd.mssv
                WHERE sm.tong_mon_ctdt = ISNULL(sd.mon_dat, 0)
                ORDER BY sm.mssv
            `);
        res.json(result.recordset);
    } catch (err) {
        console.error('Lỗi câu 4:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
