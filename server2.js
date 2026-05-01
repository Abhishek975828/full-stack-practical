const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');

const PORT = 3000;
const LOG_FILE = path.join(__dirname, 'visitor.log');
const BACKUP_FILE = path.join(__dirname, 'backup.log');

const server = http.createServer((req, res) => {
    const { method, url } = req;

    
    const sendJSON = (status, data) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(data));
    };

    
    if (method === 'GET' && url === '/updateUser') {
        const entry = `Visitor entry at: ${new Date().toISOString()}\n`;
        fs.appendFile(LOG_FILE, entry, (err) => {
            if (err) return sendJSON(500, { error: 'Failed to update log' });
            sendJSON(200, { message: 'Visitor entry added', timestamp: new Date() });
        });
    }

    
    else if (method === 'GET' && url === '/savelog') {
        fs.readFile(LOG_FILE, 'utf8', (err, data) => {
            if (err && err.code !== 'ENOENT') return sendJSON(500, { error: 'Read error' });
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end(data || 'Log is empty');
        });
    }

    
    else if (method === 'POST' && url === '/backup') {
        fs.copyFile(LOG_FILE, BACKUP_FILE, (err) => {
            if (err) return sendJSON(500, { error: 'Backup failed', details: err.message });
            sendJSON(200, { message: 'Backup created successfully' });
        });
    }

    
    else if (method === 'GET' && url === '/clearlog') {
        fs.writeFile(LOG_FILE, '', (err) => {
            if (err) return sendJSON(500, { error: 'Clear failed' });
            sendJSON(200, { message: 'Log cleared' });
        });
    }

    
    else if (method === 'GET' && url === '/serverInfo') {
        const info = {
            platform: os.platform(),
            architecture: os.arch(),
            totalMemory: `${(os.totalmem() / 1e9).toFixed(2)} GB`,
            freeMemory: `${(os.freemem() / 1e9).toFixed(2)} GB`,
            uptime: `${os.uptime()} seconds`
        };
        sendJSON(200, info);
    }

    
    else {
        sendJSON(404, { error: 'Route not found' });
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});