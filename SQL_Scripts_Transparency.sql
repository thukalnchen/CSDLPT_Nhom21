-- ===================================================================
-- SQL SCRIPTS - DISTRIBUTED DATABASE TRANSPARENCY
-- ===================================================================
-- Mô tả: File này chứa các câu truy vấn SQL với 2 mức độ trong suốt
-- - Mức 1: Trong suốt phân mảnh (Fragmentation Transparency)
-- - Mức 2: Trong suốt vị trí (Location Transparency)
-- ===================================================================

-- ===================================================================
-- MỨC 1: TRONG SUỐT PHÂN MẢNH (FRAGMENTATION TRANSPARENCY)
-- ===================================================================
-- Người dùng không cần biết dữ liệu được phân mảnh như thế nào
-- Truy vấn trên toàn bộ dữ liệu như thể nó không bị phân mảnh
-- ===================================================================

-- -------------------------------------------------------------------
-- CÂU 1: Môn học và điểm thi của sinh viên đạt từ điểm 5 trở lên
-- -------------------------------------------------------------------
-- Input: @mssv (Mã sinh viên)
-- Output: Tên môn học, điểm thi (>= 5)
-- -------------------------------------------------------------------

-- Mức 1: Fragmentation Transparency
DECLARE @mssv VARCHAR(10) = 'SV001'; -- Gán giá trị cho biến

SELECT 
    mh.tenmh AS N'Tên Môn Học',
    dk.diemthi AS N'Điểm Thi'
FROM dangky dk
INNER JOIN monhoc mh ON dk.msmon = mh.msmh
WHERE dk.mssv = @mssv 
    AND dk.diemthi >= 5
ORDER BY dk.diemthi DESC;

-- Giải thích:
-- - Truy vấn trực tiếp trên các bảng toàn cục (dangky, monhoc)
-- - Không cần biết dữ liệu có bị phân mảnh theo khoa hay không
-- - Hệ thống tự động xử lý việc kết hợp dữ liệu từ các fragment


-- -------------------------------------------------------------------
-- CÂU 2: Tất cả các khóa học của một khoa
-- -------------------------------------------------------------------
-- Input: @tenkhoa (Tên khoa)
-- Output: Danh sách các khóa học
-- -------------------------------------------------------------------

-- Mức 1: Fragmentation Transparency
DECLARE @tenkhoa NVARCHAR(100) = N'Công Nghệ Thông Tin'; -- Gán giá trị cho biến

SELECT DISTINCT 
    ct.khoahoc AS N'Khóa Học',
    k.tenkhoa AS N'Tên Khoa'
FROM ctdaotao ct
INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
WHERE k.tenkhoa = @tenkhoa
ORDER BY ct.khoahoc;

-- Giải thích:
-- - Truy vấn trực tiếp trên bảng toàn cục ctdaotao và khoa
-- - Không quan tâm dữ liệu được lưu ở site nào
-- - Hệ thống tự động xử lý việc truy xuất từ các fragment


-- -------------------------------------------------------------------
-- CÂU 3: Môn học trong CTĐT mà sinh viên phải đạt để tốt nghiệp
-- -------------------------------------------------------------------
-- Input: @mssv (Mã sinh viên)
-- Output: Mã môn học, tên môn học cần phải đạt (>= 5 điểm)
-- -------------------------------------------------------------------

-- Mức 1: Fragmentation Transparency
DECLARE @mssv VARCHAR(10) = 'SV002'; -- Gán giá trị cho biến

SELECT 
    mh.msmh AS N'Mã Môn Học',
    mh.tenmh AS N'Tên Môn Học',
    CASE 
        WHEN dk.diemthi IS NULL THEN N'Chưa thi'
        WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
        ELSE CAST(dk.diemthi AS NVARCHAR) + N' (Đã đạt)'
    END AS N'Trạng Thái'
FROM sinhvien sv
INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
INNER JOIN monhoc mh ON ct.msmh = mh.msmh
LEFT JOIN dangky dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
WHERE sv.mssv = @mssv
ORDER BY mh.msmh;

-- Giải thích:
-- - Kết hợp dữ liệu từ nhiều bảng toàn cục
-- - Không cần biết dữ liệu sinh viên, chương trình đào tạo được phân mảnh ra sao
-- - Hệ thống tự động thu thập và kết hợp dữ liệu từ các fragment


-- -------------------------------------------------------------------
-- CÂU 4: Sinh viên đủ điều kiện tốt nghiệp
-- -------------------------------------------------------------------
-- Output: Mã sinh viên, họ tên của sinh viên đủ điều kiện tốt nghiệp
-- -------------------------------------------------------------------

-- Mức 1: Fragmentation Transparency
WITH SinhVienMonHoc AS (
    -- Tổng số môn học trong chương trình đào tạo của mỗi sinh viên
    SELECT 
        sv.mssv,
        sv.hoten,
        k.tenkhoa,
        sv.khoahoc,
        COUNT(ct.msmh) AS tong_mon_ctdt
    FROM sinhvien sv
    INNER JOIN khoa k ON sv.mskhoa = k.mskhoa
    INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    GROUP BY sv.mssv, sv.hoten, k.tenkhoa, sv.khoahoc
),
SinhVienDat AS (
    -- Số môn đã đạt (điểm >= 5) của mỗi sinh viên
    SELECT 
        sv.mssv,
        COUNT(CASE WHEN dk.diemthi >= 5 THEN 1 END) AS mon_dat
    FROM sinhvien sv
    INNER JOIN ctdaotao ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    LEFT JOIN dangky dk ON sv.mssv = dk.mssv AND ct.msmh = dk.msmon
    GROUP BY sv.mssv
)
-- Sinh viên đạt đủ điều kiện: Số môn đạt = Tổng số môn trong CTĐT
SELECT 
    sm.mssv AS N'Mã Sinh Viên',
    sm.hoten AS N'Họ Tên',
    sm.tenkhoa AS N'Khoa',
    sm.khoahoc AS N'Khóa Học',
    sm.tong_mon_ctdt AS N'Tổng Môn CTĐT',
    ISNULL(sd.mon_dat, 0) AS N'Môn Đã Đạt'
FROM SinhVienMonHoc sm
LEFT JOIN SinhVienDat sd ON sm.mssv = sd.mssv
WHERE sm.tong_mon_ctdt = ISNULL(sd.mon_dat, 0)
ORDER BY sm.mssv;

-- Giải thích:
-- - Truy vấn phức tạp với CTE (Common Table Expression)
-- - Kết hợp dữ liệu từ nhiều bảng toàn cục
-- - Không cần biết cấu trúc phân mảnh của hệ thống


-- ===================================================================
-- MỨC 2: TRONG SUỐT VỊ TRÍ (LOCATION TRANSPARENCY)
-- ===================================================================
-- Người dùng phải biết dữ liệu được phân mảnh như thế nào
-- Nhưng không cần biết các fragment được lưu trữ ở đâu (site nào)
-- Truy vấn trực tiếp trên các fragment
-- ===================================================================

-- Giả định phân mảnh:
-- Fragment 1 (F1): Dữ liệu của Khoa K1 (Công Nghệ Thông Tin)
-- Fragment 2 (F2): Dữ liệu của Khoa K2 (Quản Trị Kinh Doanh)

-- Các bảng được phân mảnh theo khoa:
-- - sinhvien_F1, sinhvien_F2
-- - ctdaotao_F1, ctdaotao_F2
-- - dangky_F1, dangky_F2 (dựa trên khoa của sinh viên)

-- Các bảng không phân mảnh (replicated):
-- - khoa (nhỏ, cần thiết ở mọi site)
-- - monhoc (nhỏ, cần thiết ở mọi site)


-- -------------------------------------------------------------------
-- CÂU 1: Môn học và điểm thi của sinh viên đạt từ điểm 5 trở lên
-- -------------------------------------------------------------------
-- Input: @mssv (Mã sinh viên)
-- -------------------------------------------------------------------

-- Mức 2: Location Transparency
DECLARE @mssv VARCHAR(10) = 'SV001';

-- Bước 1: Xác định sinh viên thuộc fragment nào
-- (Trong thực tế, ứng dụng cần xác định fragment trước khi query)

-- Trường hợp 1: Sinh viên thuộc Fragment 1 (Khoa K1)
SELECT 
    mh.tenmh AS N'Tên Môn Học',
    dk.diemthi AS N'Điểm Thi'
FROM dangky_F1 dk  -- Query trực tiếp trên fragment F1
INNER JOIN monhoc mh ON dk.msmon = mh.msmh
WHERE dk.mssv = @mssv 
    AND dk.diemthi >= 5
ORDER BY dk.diemthi DESC;

-- Trường hợp 2: Sinh viên thuộc Fragment 2 (Khoa K2)
-- SELECT 
--     mh.tenmh AS N'Tên Môn Học',
--     dk.diemthi AS N'Điểm Thi'
-- FROM dangky_F2 dk  -- Query trực tiếp trên fragment F2
-- INNER JOIN monhoc mh ON dk.msmon = mh.msmh
-- WHERE dk.mssv = @mssv 
--     AND dk.diemthi >= 5
-- ORDER BY dk.diemthi DESC;

-- Hoặc query cả 2 fragment và UNION (nếu không biết trước)
SELECT 
    mh.tenmh AS N'Tên Môn Học',
    dk.diemthi AS N'Điểm Thi'
FROM dangky_F1 dk
INNER JOIN monhoc mh ON dk.msmon = mh.msmh
WHERE dk.mssv = @mssv AND dk.diemthi >= 5

UNION ALL

SELECT 
    mh.tenmh AS N'Tên Môn Học',
    dk.diemthi AS N'Điểm Thi'
FROM dangky_F2 dk
INNER JOIN monhoc mh ON dk.msmon = mh.msmh
WHERE dk.mssv = @mssv AND dk.diemthi >= 5
ORDER BY [Điểm Thi] DESC;


-- -------------------------------------------------------------------
-- CÂU 2: Tất cả các khóa học của một khoa
-- -------------------------------------------------------------------
-- Input: @tenkhoa (Tên khoa)
-- -------------------------------------------------------------------

-- Mức 2: Location Transparency
DECLARE @tenkhoa NVARCHAR(100) = N'Công Nghệ Thông Tin';

-- Trường hợp 1: Khoa K1 - Query trên Fragment 1
SELECT DISTINCT 
    ct.khoahoc AS N'Khóa Học',
    k.tenkhoa AS N'Tên Khoa'
FROM ctdaotao_F1 ct  -- Query trực tiếp trên fragment F1
INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
WHERE k.tenkhoa = @tenkhoa
ORDER BY ct.khoahoc;

-- Trường hợp 2: Khoa K2 - Query trên Fragment 2
-- SELECT DISTINCT 
--     ct.khoahoc AS N'Khóa Học',
--     k.tenkhoa AS N'Tên Khoa'
-- FROM ctdaotao_F2 ct  -- Query trực tiếp trên fragment F2
-- INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
-- WHERE k.tenkhoa = @tenkhoa
-- ORDER BY ct.khoahoc;

-- Hoặc query cả 2 fragment và UNION (nếu không biết khoa thuộc fragment nào)
SELECT DISTINCT 
    ct.khoahoc AS N'Khóa Học',
    k.tenkhoa AS N'Tên Khoa'
FROM ctdaotao_F1 ct
INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
WHERE k.tenkhoa = @tenkhoa

UNION

SELECT DISTINCT 
    ct.khoahoc AS N'Khóa Học',
    k.tenkhoa AS N'Tên Khoa'
FROM ctdaotao_F2 ct
INNER JOIN khoa k ON ct.mskhoa = k.mskhoa
WHERE k.tenkhoa = @tenkhoa
ORDER BY [Khóa Học];


-- -------------------------------------------------------------------
-- CÂU 3: Môn học trong CTĐT mà sinh viên phải đạt để tốt nghiệp
-- -------------------------------------------------------------------
-- Input: @mssv (Mã sinh viên)
-- -------------------------------------------------------------------

-- Mức 2: Location Transparency
DECLARE @mssv VARCHAR(10) = 'SV002';

-- Trường hợp 1: Sinh viên thuộc Fragment 1 (Khoa K1)
SELECT 
    mh.msmh AS N'Mã Môn Học',
    mh.tenmh AS N'Tên Môn Học',
    CASE 
        WHEN dk.diemthi IS NULL THEN N'Chưa thi'
        WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
        ELSE CAST(dk.diemthi AS NVARCHAR) + N' (Đã đạt)'
    END AS N'Trạng Thái'
FROM sinhvien_F1 sv  -- Query trên fragment F1
INNER JOIN ctdaotao_F1 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
INNER JOIN monhoc mh ON ct.msmh = mh.msmh
LEFT JOIN dangky_F1 dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
WHERE sv.mssv = @mssv
ORDER BY mh.msmh;

-- Trường hợp 2: Sinh viên thuộc Fragment 2 (Khoa K2)
-- SELECT 
--     mh.msmh AS N'Mã Môn Học',
--     mh.tenmh AS N'Tên Môn Học',
--     CASE 
--         WHEN dk.diemthi IS NULL THEN N'Chưa thi'
--         WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
--         ELSE CAST(dk.diemthi AS NVARCHAR) + N' (Đã đạt)'
--     END AS N'Trạng Thái'
-- FROM sinhvien_F2 sv  -- Query trên fragment F2
-- INNER JOIN ctdaotao_F2 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
-- INNER JOIN monhoc mh ON ct.msmh = mh.msmh
-- LEFT JOIN dangky_F2 dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
-- WHERE sv.mssv = @mssv
-- ORDER BY mh.msmh;

-- Hoặc query cả 2 fragment và UNION
SELECT 
    mh.msmh AS N'Mã Môn Học',
    mh.tenmh AS N'Tên Môn Học',
    CASE 
        WHEN dk.diemthi IS NULL THEN N'Chưa thi'
        WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
        ELSE CAST(dk.diemthi AS NVARCHAR) + N' (Đã đạt)'
    END AS N'Trạng Thái'
FROM sinhvien_F1 sv
INNER JOIN ctdaotao_F1 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
INNER JOIN monhoc mh ON ct.msmh = mh.msmh
LEFT JOIN dangky_F1 dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
WHERE sv.mssv = @mssv

UNION ALL

SELECT 
    mh.msmh AS N'Mã Môn Học',
    mh.tenmh AS N'Tên Môn Học',
    CASE 
        WHEN dk.diemthi IS NULL THEN N'Chưa thi'
        WHEN dk.diemthi < 5 THEN CAST(dk.diemthi AS NVARCHAR) + N' (Chưa đạt)'
        ELSE CAST(dk.diemthi AS NVARCHAR) + N' (Đã đạt)'
    END AS N'Trạng Thái'
FROM sinhvien_F2 sv
INNER JOIN ctdaotao_F2 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
INNER JOIN monhoc mh ON ct.msmh = mh.msmh
LEFT JOIN dangky_F2 dk ON sv.mssv = dk.mssv AND mh.msmh = dk.msmon
WHERE sv.mssv = @mssv
ORDER BY [Mã Môn Học];


-- -------------------------------------------------------------------
-- CÂU 4: Sinh viên đủ điều kiện tốt nghiệp
-- -------------------------------------------------------------------

-- Mức 2: Location Transparency
-- Query trên từng fragment và kết hợp kết quả

WITH SinhVienMonHoc_F1 AS (
    SELECT 
        sv.mssv,
        sv.hoten,
        k.tenkhoa,
        sv.khoahoc,
        COUNT(ct.msmh) AS tong_mon_ctdt
    FROM sinhvien_F1 sv  -- Fragment 1
    INNER JOIN khoa k ON sv.mskhoa = k.mskhoa
    INNER JOIN ctdaotao_F1 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    GROUP BY sv.mssv, sv.hoten, k.tenkhoa, sv.khoahoc
),
SinhVienDat_F1 AS (
    SELECT 
        sv.mssv,
        COUNT(CASE WHEN dk.diemthi >= 5 THEN 1 END) AS mon_dat
    FROM sinhvien_F1 sv  -- Fragment 1
    INNER JOIN ctdaotao_F1 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    LEFT JOIN dangky_F1 dk ON sv.mssv = dk.mssv AND ct.msmh = dk.msmon
    GROUP BY sv.mssv
),
SinhVienMonHoc_F2 AS (
    SELECT 
        sv.mssv,
        sv.hoten,
        k.tenkhoa,
        sv.khoahoc,
        COUNT(ct.msmh) AS tong_mon_ctdt
    FROM sinhvien_F2 sv  -- Fragment 2
    INNER JOIN khoa k ON sv.mskhoa = k.mskhoa
    INNER JOIN ctdaotao_F2 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    GROUP BY sv.mssv, sv.hoten, k.tenkhoa, sv.khoahoc
),
SinhVienDat_F2 AS (
    SELECT 
        sv.mssv,
        COUNT(CASE WHEN dk.diemthi >= 5 THEN 1 END) AS mon_dat
    FROM sinhvien_F2 sv  -- Fragment 2
    INNER JOIN ctdaotao_F2 ct ON sv.mskhoa = ct.mskhoa AND sv.khoahoc = ct.khoahoc
    LEFT JOIN dangky_F2 dk ON sv.mssv = dk.mssv AND ct.msmh = dk.msmon
    GROUP BY sv.mssv
),
KetQua_F1 AS (
    SELECT 
        sm.mssv,
        sm.hoten,
        sm.tenkhoa,
        sm.khoahoc,
        sm.tong_mon_ctdt,
        ISNULL(sd.mon_dat, 0) AS mon_dat
    FROM SinhVienMonHoc_F1 sm
    LEFT JOIN SinhVienDat_F1 sd ON sm.mssv = sd.mssv
    WHERE sm.tong_mon_ctdt = ISNULL(sd.mon_dat, 0)
),
KetQua_F2 AS (
    SELECT 
        sm.mssv,
        sm.hoten,
        sm.tenkhoa,
        sm.khoahoc,
        sm.tong_mon_ctdt,
        ISNULL(sd.mon_dat, 0) AS mon_dat
    FROM SinhVienMonHoc_F2 sm
    LEFT JOIN SinhVienDat_F2 sd ON sm.mssv = sd.mssv
    WHERE sm.tong_mon_ctdt = ISNULL(sd.mon_dat, 0)
)
-- Kết hợp kết quả từ cả 2 fragment
SELECT 
    mssv AS N'Mã Sinh Viên',
    hoten AS N'Họ Tên',
    tenkhoa AS N'Khoa',
    khoahoc AS N'Khóa Học',
    tong_mon_ctdt AS N'Tổng Môn CTĐT',
    mon_dat AS N'Môn Đã Đạt'
FROM KetQua_F1

UNION ALL

SELECT 
    mssv AS N'Mã Sinh Viên',
    hoten AS N'Họ Tên',
    tenkhoa AS N'Khoa',
    khoahoc AS N'Khóa Học',
    tong_mon_ctdt AS N'Tổng Môn CTĐT',
    mon_dat AS N'Môn Đã Đạt'
FROM KetQua_F2
ORDER BY [Mã Sinh Viên];


-- ===================================================================
-- GHI CHÚ VỀ HAI MỨC TRANSPARENCY
-- ===================================================================

/*
PHÂN BIỆT HAI MỨC:

1. MỨC 1 - FRAGMENTATION TRANSPARENCY (Trong suốt phân mảnh):
   - Người dùng/lập trình viên KHÔNG cần biết:
     + Dữ liệu có được phân mảnh hay không
     + Được phân mảnh theo tiêu chí gì (theo khoa, theo năm, ...)
     + Có bao nhiêu fragment
   - Query trên các bảng toàn cục (global relations)
   - CSDL phân tán tự động:
     + Xác định fragment nào chứa dữ liệu cần thiết
     + Thu thập dữ liệu từ các fragment
     + Kết hợp kết quả
   - ƯU ĐIỂM: Đơn giản, dễ lập trình
   - NHƯỢC ĐIỂM: Performance có thể không tối ưu

2. MỨC 2 - LOCATION TRANSPARENCY (Trong suốt vị trí):
   - Người dùng/lập trình viên PHẢI biết:
     + Dữ liệu được phân mảnh như thế nào
     + Có bao nhiêu fragment
     + Phân mảnh theo tiêu chí gì
   - Người dùng/lập trình viên KHÔNG cần biết:
     + Các fragment được lưu ở site nào (server nào)
     + Địa chỉ vật lý của các site
   - Query trực tiếp trên các fragment cụ thể
   - Phải tự kết hợp kết quả (UNION/UNION ALL)
   - ƯU ĐIỂM: Performance tốt hơn, kiểm soát tốt hơn
   - NHƯỢC ĐIỂM: Phức tạp hơn, phải hiểu cấu trúc phân mảnh

VÍ DỤ MINH HỌA:

Fragmentation Transparency:
    SELECT * FROM sinhvien WHERE mskhoa = 'K1';
    --> Hệ thống tự động tìm đúng fragment chứa sinh viên khoa K1

Location Transparency:
    SELECT * FROM sinhvien_F1 WHERE mskhoa = 'K1';
    --> Lập trình viên biết sinh viên K1 nằm ở fragment F1
    --> Nhưng không cần biết F1 lưu ở server nào

TRONG THỰC TÉ:
- Hầu hết CSDL phân tán hiện đại hỗ trợ Fragmentation Transparency
- Location Transparency thường được dùng khi cần tối ưu performance
- Có thể kết hợp cả hai: dùng Fragmentation Transparency cho queries 
  thông thường, Location Transparency cho queries quan trọng cần tối ưu
*/

-- ===================================================================
-- KẾT THÚC FILE SQL SCRIPTS
-- ===================================================================
