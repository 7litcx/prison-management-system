require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Global error handler
app.use((err, req, res, next) => {
    console.error('💥 GLOBAL ERROR:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
});

const { initializeDb } = require('./config/db');

// Initialize
(async () => {
    try {
        console.log('🚀 Starting backend...');
        
        await initializeDb();
        
        app.use('/api/auth', require('./routes/auth'));
        app.use('/api/users', require('./routes/users'));
        app.use('/api/staff', require('./routes/staff'));
        app.use('/api/inmates', require('./routes/inmates'));
        app.use('/api/visits', require('./routes/visits'));
        app.use('/api/cells', require('./routes/cells'));
        app.use('/api/inquiries', require('./routes/inquiries'));
        
        console.log('✅ Backend fully ready!');
    } catch (error) {
        console.error('💥 CRITICAL STARTUP ERROR:', error);
        process.exit(1);
    }
})();

app.listen(process.env.PORT || 5000, () => {
    console.log('🌐 Server running on port 5000');
});