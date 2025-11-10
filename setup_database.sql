-- Tạo database
CREATE DATABASE CSDLPT_QUANLYSINHVIENN;
GO

USE CSDLPT_QUANLYSINHVIENN;
GO

-- 1. Bảng KHOA
CREATE TABLE khoa (
    mskhoa VARCHAR(10) PRIMARY KEY,
    tenkhoa NVARCHAR(100) NOT NULL
);

-- 2. Bảng MÔN HỌC
CREATE TABLE monhoc (
    msmh VARCHAR(10) PRIMARY KEY,
    tenmh NVARCHAR(200) NOT NULL
);

-- 3. Bảng CHƯƠNG TRÌNH ĐÀO TẠO
CREATE TABLE ctdaotao (
    mskhoa VARCHAR(10),
    khoahoc VARCHAR(10),
    msmh VARCHAR(10),
    PRIMARY KEY (mskhoa, khoahoc, msmh),
    FOREIGN KEY (mskhoa) REFERENCES khoa(mskhoa),
    FOREIGN KEY (msmh) REFERENCES monhoc(msmh)
);

-- 4. Bảng SINH VIÊN
CREATE TABLE sinhvien (
    mssv VARCHAR(10) PRIMARY KEY,
    hoten NVARCHAR(100) NOT NULL,
    mskhoa VARCHAR(10),
    khoahoc VARCHAR(10),
    FOREIGN KEY (mskhoa) REFERENCES khoa(mskhoa)
);

-- 5. Bảng ĐĂNG KÝ
CREATE TABLE dangky (
    mssv VARCHAR(10),
    msmon VARCHAR(10),
    diemthi DECIMAL(3,1),
    PRIMARY KEY (mssv, msmon),
    FOREIGN KEY (mssv) REFERENCES sinhvien(mssv),
    FOREIGN KEY (msmon) REFERENCES monhoc(msmh)
);

-- Thêm dữ liệu mẫu - CHỈ 2 KHOA: K1 và K2
INSERT INTO khoa VALUES ('K1', N'Công Nghệ Thông Tin');
INSERT INTO khoa VALUES ('K2', N'Quản Trị Kinh Doanh');

-- Môn học
INSERT INTO monhoc VALUES ('MH01', N'Cơ Sở Dữ Liệu');
INSERT INTO monhoc VALUES ('MH02', N'Lập Trình Web');
INSERT INTO monhoc VALUES ('MH03', N'Cấu Trúc Dữ Liệu & Giải Thuật');
INSERT INTO monhoc VALUES ('MH04', N'Mạng Máy Tính');
INSERT INTO monhoc VALUES ('MH05', N'Quản Trị Marketing');
INSERT INTO monhoc VALUES ('MH06', N'Kinh Tế Vi Mô');
INSERT INTO monhoc VALUES ('MH07', N'Toán Cao Cấp');
INSERT INTO monhoc VALUES ('MH08', N'Tiếng Anh Chuyên Ngành');

-- Sinh viên - CHỈ THUỘC K1 và K2
INSERT INTO sinhvien VALUES ('SV001', N'Nguyễn Văn An', 'K1', '2021-2025');
INSERT INTO sinhvien VALUES ('SV002', N'Trần Thị Bình', 'K1', '2021-2025');
INSERT INTO sinhvien VALUES ('SV003', N'Lê Hoàng Châu', 'K1', '2022-2026');
INSERT INTO sinhvien VALUES ('SV004', N'Phạm Thị Dung', 'K2', '2022-2026');
INSERT INTO sinhvien VALUES ('SV005', N'Hoàng Văn Em', 'K2', '2023-2027');
INSERT INTO sinhvien VALUES ('SV006', N'Vũ Thị Phương', 'K1', '2023-2027');
INSERT INTO sinhvien VALUES ('SV007', N'Đặng Văn Giang', 'K2', '2023-2027');

-- Chương trình đào tạo - CHỈ CHO K1 và K2
-- Khoa K1 (Công Nghệ Thông Tin) - Khóa 2021-2025
INSERT INTO ctdaotao VALUES ('K1', '2021-2025', 'MH01');
INSERT INTO ctdaotao VALUES ('K1', '2021-2025', 'MH02');
INSERT INTO ctdaotao VALUES ('K1', '2021-2025', 'MH03');
INSERT INTO ctdaotao VALUES ('K1', '2021-2025', 'MH04');
INSERT INTO ctdaotao VALUES ('K1', '2021-2025', 'MH07');

-- Khoa K1 (Công Nghệ Thông Tin) - Khóa 2022-2026
INSERT INTO ctdaotao VALUES ('K1', '2022-2026', 'MH01');
INSERT INTO ctdaotao VALUES ('K1', '2022-2026', 'MH02');
INSERT INTO ctdaotao VALUES ('K1', '2022-2026', 'MH03');
INSERT INTO ctdaotao VALUES ('K1', '2022-2026', 'MH04');
INSERT INTO ctdaotao VALUES ('K1', '2022-2026', 'MH07');

-- Khoa K1 (Công Nghệ Thông Tin) - Khóa 2023-2027
INSERT INTO ctdaotao VALUES ('K1', '2023-2027', 'MH01');
INSERT INTO ctdaotao VALUES ('K1', '2023-2027', 'MH02');
INSERT INTO ctdaotao VALUES ('K1', '2023-2027', 'MH03');
INSERT INTO ctdaotao VALUES ('K1', '2023-2027', 'MH04');
INSERT INTO ctdaotao VALUES ('K1', '2023-2027', 'MH07');

-- Khoa K2 (Quản Trị Kinh Doanh) - Khóa 2022-2026
INSERT INTO ctdaotao VALUES ('K2', '2022-2026', 'MH05');
INSERT INTO ctdaotao VALUES ('K2', '2022-2026', 'MH06');
INSERT INTO ctdaotao VALUES ('K2', '2022-2026', 'MH07');
INSERT INTO ctdaotao VALUES ('K2', '2022-2026', 'MH08');

-- Khoa K2 (Quản Trị Kinh Doanh) - Khóa 2023-2027
INSERT INTO ctdaotao VALUES ('K2', '2023-2027', 'MH05');
INSERT INTO ctdaotao VALUES ('K2', '2023-2027', 'MH06');
INSERT INTO ctdaotao VALUES ('K2', '2023-2027', 'MH07');
INSERT INTO ctdaotao VALUES ('K2', '2023-2027', 'MH08');

-- Đăng ký môn học
INSERT INTO dangky VALUES ('SV001', 'MH01', 8.5);
INSERT INTO dangky VALUES ('SV001', 'MH02', 7.0);
INSERT INTO dangky VALUES ('SV001', 'MH03', 9.0);
INSERT INTO dangky VALUES ('SV001', 'MH04', 8.0);
INSERT INTO dangky VALUES ('SV001', 'MH07', 7.5);
INSERT INTO dangky VALUES ('SV002', 'MH01', 9.0);
INSERT INTO dangky VALUES ('SV002', 'MH02', 6.5);
INSERT INTO dangky VALUES ('SV002', 'MH04', 7.5);
INSERT INTO dangky VALUES ('SV003', 'MH01', 8.0);
INSERT INTO dangky VALUES ('SV003', 'MH03', 9.5);
INSERT INTO dangky VALUES ('SV004', 'MH05', 8.5);
INSERT INTO dangky VALUES ('SV004', 'MH06', 7.0);
INSERT INTO dangky VALUES ('SV005', 'MH05', 8.0);
INSERT INTO dangky VALUES ('SV005', 'MH07', 9.0);
INSERT INTO dangky VALUES ('SV006', 'MH02', 7.5);
INSERT INTO dangky VALUES ('SV007', 'MH08', 8.5);

PRINT 'Database CSDLPT_QUANLYSINHVIENN đã được tạo thành công với 2 khoa K1 và K2!';
GO