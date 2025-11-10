const sql = require('mssql');
require('dotenv').config();

// Sử dụng Connection String nếu có, nếu không thì dùng config object
const connectionString = process.env.DB_CONNECTION_STRING;

const config = connectionString ? connectionString : {
    server: process.env.DB_SERVER,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_CERT === 'true',
        enableArithAbort: true,
        useUTC: false,
        charset: 'utf8'
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let pool;

async function getConnection() {
    try {
        if (!pool) {
            pool = await sql.connect(config);
            console.log('✅ Đã kết nối thành công đến MS SQL Server');
            console.log(`📊 Database: ${connectionString ? 'Dùng Connection String' : process.env.DB_NAME}`);
        }
        return pool;
    } catch (err) {
        console.error('❌ Lỗi kết nối database:', err.message);
        console.error('📝 Chi tiết:', err);
        throw err;
    }
}

module.exports = {
    getConnection,
    sql
};
