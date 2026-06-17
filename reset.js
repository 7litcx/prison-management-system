const bcrypt = require('bcryptjs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function run() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'PrisonManagement',
            port: 3306
        });

        const hash = await bcrypt.hash('admin123', 10);
        
        console.log("Resetting all core users...");
        await connection.execute("DELETE FROM Users WHERE username IN ('admin', 'staff1', 'visitor1')");
        
        await connection.execute(`INSERT INTO Users (username, password_hash, role) VALUES ('admin', ?, 'admin')`, [hash]);
        await connection.execute(`INSERT INTO Users (username, password_hash, role) VALUES ('staff1', ?, 'staff')`, [hash]);
        await connection.execute(`INSERT INTO Users (username, password_hash, role) VALUES ('visitor1', ?, 'visitor')`, [hash]);
        
        // Recreate tables to ensure correct schema
        await connection.execute("DROP TABLE IF EXISTS Visits");
        await connection.execute("DROP TABLE IF EXISTS Inmates");
        await connection.execute("DROP TABLE IF EXISTS Staff");
        await connection.execute("DROP TABLE IF EXISTS Cells");

        await connection.execute(`
            CREATE TABLE Cells (
                id VARCHAR(50) PRIMARY KEY,
                block VARCHAR(50) NOT NULL,
                capacity INT NOT NULL,
                occupied INT NOT NULL DEFAULT 0,
                status VARCHAR(50) NOT NULL DEFAULT 'available'
            )
        `);

        await connection.execute(`
            CREATE TABLE Staff (
                id VARCHAR(50) PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                position VARCHAR(255) NOT NULL,
                department VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                hire_date VARCHAR(50) NOT NULL
            )
        `);

        await connection.execute(`
            CREATE TABLE Inmates (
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

        await connection.execute(`
            CREATE TABLE Visits (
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

        console.log("Seeding Cells...");
        await connection.execute("INSERT INTO Cells (id, block, capacity, occupied, status) VALUES ('A-101', 'A', 2, 2, 'full')");
        await connection.execute("INSERT INTO Cells (id, block, capacity, occupied, status) VALUES ('A-102', 'A', 2, 1, 'available')");
        
        console.log("Seeding Inmates...");
        await connection.execute("INSERT INTO Inmates (name, inmate_id, crime, sentence, cell_id) VALUES ('John Doe', 'INM-001', 'Theft', '5 Years', 'A-101')");
        await connection.execute("INSERT INTO Inmates (name, inmate_id, crime, sentence, cell_id) VALUES ('Jane Doe', 'INM-002', 'Fraud', '3 Years', 'A-102')");
        
        console.log("Seeding Staff...");
        await connection.execute("INSERT INTO Staff (id, name, position, department, email, hire_date) VALUES ('STF001', 'Sarah Connor', 'Correctional Officer', 'Security', 'sarah.connor@prison.gov', '3/15/2020')");
        await connection.execute("INSERT INTO Staff (id, name, position, department, email, hire_date) VALUES ('STF002', 'John Smith', 'Warden', 'Administration', 'john.smith@prison.gov', '1/10/2018')");
        
        console.log("✅ Database Seeding completed. All passwords are 'admin123'");
        await connection.end();
    } catch (e) {
        console.error(e);
    }
}
run();
