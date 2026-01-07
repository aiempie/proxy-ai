const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const TARGET_URL = process.env.TARGET_URL || 'http://192.168.31.200:8317';
const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

// Middleware để parse JSON và URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware để parse raw body
app.use(express.raw({ type: '*/*', limit: '10mb' }));

// Route để nhận tất cả các request
app.all('*', async (req, res) => {
    try {
        if (isProduction) {
            // Production: Log minimal info
            console.log('\n=== Request ===');
            console.log('Path:', req.path);
            console.log('Host:', req.headers.host);
            console.log('Authorization:', req.headers.authorization || 'None');
        } else {
            // Development: Log everything
            console.log('\n=== Incoming Request ===');
            console.log('Method:', req.method);
            console.log('Path:', req.path);
            console.log('Query:', req.query);
            console.log('Headers:', req.headers);
            console.log('Body:', req.body);
            console.log('Params:', req.params);
        }

        // Chuẩn bị URL đích với path và query
        const targetUrl = new URL(req.originalUrl, TARGET_URL).href;

        if (!isProduction) {
            console.log('Forwarding to:', targetUrl);
        }

        // Gửi request đến target URL với cùng method, headers và body
        const response = await axios({
            method: req.method,
            url: targetUrl,
            data: req.body,
            headers: {
                ...req.headers,
                host: new URL(TARGET_URL).host // Update host header
            },
            timeout: 10000, // 10 seconds timeout
            validateStatus: () => true // Accept all status codes
        });

        if (isProduction) {
            // Production: Log only status
            console.log('Status:', response.status);
        } else {
            // Development: Log full response
            console.log('=== Response from target ===');
            console.log('Status:', response.status);
            console.log('Data:', response.data);
        }

        // Trả về response giống hoàn toàn với target server
        res.status(response.status)
            .set(response.headers)
            .send(response.data);

    } catch (error) {
        if (!isProduction) {
            console.error('=== Error ===');
            console.error('Message:', error.message);
        }

        if (error.response) {
            // Target server responded with error - return exact response
            if (isProduction) {
                console.log('Status:', error.response.status);
            } else {
                console.error('Target Status:', error.response.status);
                console.error('Target Data:', error.response.data);
            }

            res.status(error.response.status)
                .set(error.response.headers)
                .send(error.response.data);
        } else if (error.request) {
            // Request was made but no response received
            console.error('No response from target');

            res.status(503).json({
                error: 'Cannot connect to target server'
            });
        } else {
            // Something else happened
            console.error('Error:', error.message);

            res.status(500).json({
                error: 'Internal server error'
            });
        }
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Proxy server is running on port ${PORT}`);
    console.log(`📡 Forwarding requests to: ${TARGET_URL}`);
    console.log(`🔧 Environment: ${NODE_ENV}`);
    console.log(`\nReady to receive requests...`);
});
