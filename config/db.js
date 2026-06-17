const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const databaseName = process.env.DB_NAME || 'PrisonManagement';

// Create the pool. This doesn't actually connect until the first query.
const pool = mysql.createPool({ ...dbConfig, database: databaseName });

async function initializeDb() {
    try {
        console.log('🔍 Initializing MySQL database...');
        
        // 1. Connect without the database selected to safely create it if it doesn't exist
        const initConnection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password,
            port: dbConfig.port
        });
        
        await initConnection.query(`CREATE DATABASE IF NOT EXISTS \`${databaseName}\`;`);
        await initConnection.end();

        // 2. Ensure ALL required tables exist
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS Users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(255) NOT NULL DEFAULT 'staff'
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS Staff (
                id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                position VARCHAR(255) NOT NULL,
                department VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                hire_date VARCHAR(50) NOT NULL
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS Cells (
                id VARCHAR(50) PRIMARY KEY,
                block VARCHAR(50) NOT NULL,
                capacity INT NOT NULL,
                occupied INT NOT NULL DEFAULT 0,
                status VARCHAR(50) NOT NULL DEFAULT 'available'
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS Inmates (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                inmate_id VARCHAR(100) UNIQUE NOT NULL,
                crime VARCHAR(255),
                sentence VARCHAR(255),
                cell_id VARCHAR(50),
                status VARCHAR(50) DEFAULT 'Active',
                FOREIGN KEY (cell_id) REFERENCES Cells(id) ON DELETE SET NULL
            )
        `);

        await pool.execute(`
            CREATE TABLE IF NOT EXISTS Visits (
                id INT AUTO_INCREMENT PRIMARY KEY,
                inmate_id VARCHAR(100) NOT NULL,
                inmate_name VARCHAR(255),
                visitor_id INT NOT NULL,
                visitor_name VARCHAR(255),
                relation VARCHAR(255),
                id_document LONGTEXT,
                visit_date DATE NOT NULL,
                time_slot VARCHAR(50),
                status VARCHAR(50) DEFAULT 'Pending',
                FOREIGN KEY (visitor_id) REFERENCES Users(id) ON DELETE CASCADE
            )
        `);
        
        // 3. Create default admin if the table is empty
        const [result] = await pool.execute('SELECT COUNT(*) as count FROM Users');
        console.log(`✅ DB Test: ${result[0].count} users found`);

        if (result[0].count === 0) {
             const bcrypt = require('bcryptjs');
             const hashAdmin = await bcrypt.hash('admin123', 10);
             const hashStaff = await bcrypt.hash('staff123', 10);
             const hashVisitor = await bcrypt.hash('visitor123', 10);
             
             await pool.execute(
                 'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
                 ['admin', hashAdmin, 'admin']
             );
             await pool.execute(
                 'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
                 ['staff1', hashStaff, 'staff']
             );
             await pool.execute(
                 'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
                 ['visitor1', hashVisitor, 'visitor']
             );
             console.log('✅ Default users created (admin: admin123, staff1: staff123, visitor1: visitor123)');
        }

        console.log('✅ MySQL Database Initialized Successfully');
        return pool;
    } catch (error) {
        console.error('❌ Database Initialization Failed:', error);
        throw error;
    }
}

module.exports = { pool, initializeDb };