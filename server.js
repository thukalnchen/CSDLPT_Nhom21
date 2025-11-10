const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ charset: 'utf-8' }));
app.use(bodyParser.urlencoded({ extended: true, charset: 'utf-8' }));
app.use(express.static('public'));

// Set default charset for responses
app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});

// Routes
const khoaRoutes = require('./routes/khoa');
const monhocRoutes = require('./routes/monhoc');
const sinhvienRoutes = require('./routes/sinhvien');
const ctdaotaoRoutes = require('./routes/ctdaotao');
const dangkyRoutes = require('./routes/dangky');
const queryRoutes = require('./routes/query');

app.use('/api/khoa', khoaRoutes);
app.use('/api/monhoc', monhocRoutes);
app.use('/api/sinhvien', sinhvienRoutes);
app.use('/api/ctdaotao', ctdaotaoRoutes);
app.use('/api/dangky', dangkyRoutes);
app.use('/api/query', queryRoutes);

// Trang chủ
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
