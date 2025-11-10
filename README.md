# Hệ Thống Quản Lý Sinh Viên - Database Phân Tán

Hệ thống quản lý sinh viên với cơ sở dữ liệu phân tán trên MS SQL Server.

## Cấu trúc dự án

```
CSDLPT_code/
├── config/
│   └── database.js          # Cấu hình kết nối database
├── routes/
│   ├── khoa.js             # API endpoints cho Khoa
│   ├── monhoc.js           # API endpoints cho Môn học
│   ├── sinhvien.js         # API endpoints cho Sinh viên
│   ├── ctdaotao.js         # API endpoints cho Chương trình đào tạo
│   └── dangky.js           # API endpoints cho Đăng ký
├── public/
│   ├── css/
│   │   └── style.css       # Styles cho frontend
│   ├── js/
│   │   └── app.js          # JavaScript cho frontend
│   └── index.html          # Trang chính
├── .env                    # Biến môi trường
├── package.json            # Dependencies
├── server.js               # Server chính
└── SQLQuery3.sql          # Database schema

```

## Cài đặt

1. Cài đặt Node.js dependencies:
```bash
npm install
```

2. Tạo database trên MS SQL Server:
   - Mở SQL Server Management Studio
   - Chạy file `SQLQuery3.sql` để tạo các bảng
   - Tạo database tên `QLSV` hoặc cập nhật tên trong file `.env`

3. Cấu hình kết nối database trong file `.env`:
```
PORT=3000
DB_SERVER=MSI
DB_USER=sa
DB_PASSWORD=123
DB_NAME=QLSV
DB_ENCRYPT=false
DB_TRUST_CERT=true
```

## Chạy ứng dụng

### Development mode:
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Truy cập: http://localhost:3000

## Chức năng

### 1. Quản lý Khoa
- Thêm, sửa, xóa khoa
- Tìm kiếm khoa
- Xem danh sách khoa

### 2. Quản lý Môn học
- Thêm, sửa, xóa môn học
- Tìm kiếm môn học
- Xem danh sách môn học

### 3. Quản lý Sinh viên
- Thêm, sửa, xóa sinh viên
- Tìm kiếm sinh viên
- Xem danh sách sinh viên theo khoa

### 4. Quản lý Chương trình đào tạo
- Thêm môn học vào chương trình đào tạo
- Xóa môn học khỏi chương trình
- Xem chương trình đào tạo theo khoa và khóa học

### 5. Quản lý Đăng ký & Điểm
- Đăng ký môn học cho sinh viên
- Cập nhật điểm thi
- Xóa đăng ký
- Xem danh sách đăng ký theo sinh viên/môn học

## API Endpoints

### Khoa
- `GET /api/khoa` - Lấy tất cả khoa
- `GET /api/khoa/:mskhoa` - Lấy khoa theo mã
- `GET /api/khoa/search/:keyword` - Tìm kiếm khoa
- `POST /api/khoa` - Thêm khoa mới
- `PUT /api/khoa/:mskhoa` - Cập nhật khoa
- `DELETE /api/khoa/:mskhoa` - Xóa khoa

### Môn học
- `GET /api/monhoc` - Lấy tất cả môn học
- `GET /api/monhoc/:msmh` - Lấy môn học theo mã
- `GET /api/monhoc/search/:keyword` - Tìm kiếm môn học
- `POST /api/monhoc` - Thêm môn học mới
- `PUT /api/monhoc/:msmh` - Cập nhật môn học
- `DELETE /api/monhoc/:msmh` - Xóa môn học

### Sinh viên
- `GET /api/sinhvien` - Lấy tất cả sinh viên
- `GET /api/sinhvien/:mssv` - Lấy sinh viên theo mã
- `GET /api/sinhvien/khoa/:mskhoa` - Lấy sinh viên theo khoa
- `GET /api/sinhvien/search/:keyword` - Tìm kiếm sinh viên
- `POST /api/sinhvien` - Thêm sinh viên mới
- `PUT /api/sinhvien/:mssv` - Cập nhật sinh viên
- `DELETE /api/sinhvien/:mssv` - Xóa sinh viên

### Chương trình đào tạo
- `GET /api/ctdaotao` - Lấy tất cả chương trình đào tạo
- `GET /api/ctdaotao/khoa/:mskhoa/khoahoc/:khoahoc` - Lấy chương trình theo khoa và khóa
- `POST /api/ctdaotao` - Thêm môn vào chương trình
- `DELETE /api/ctdaotao/:mskhoa/:khoahoc/:msmh` - Xóa môn khỏi chương trình

### Đăng ký
- `GET /api/dangky` - Lấy tất cả đăng ký
- `GET /api/dangky/sinhvien/:mssv` - Lấy đăng ký theo sinh viên
- `GET /api/dangky/monhoc/:msmon` - Lấy đăng ký theo môn học
- `POST /api/dangky` - Đăng ký môn học
- `PUT /api/dangky/:mssv/:msmon` - Cập nhật điểm thi
- `DELETE /api/dangky/:mssv/:msmon` - Xóa đăng ký

## Công nghệ sử dụng

- **Backend**: Node.js + Express
- **Database**: MS SQL Server (Database phân tán)
- **Frontend**: HTML, CSS, JavaScript (Vanilla)
- **Database Driver**: mssql package

## Lưu ý

- Đảm bảo MS SQL Server đang chạy trước khi khởi động ứng dụng
- Kiểm tra thông tin kết nối database trong file `.env`
- Database đã được thiết lập phân tán theo Publication_K1
