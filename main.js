// Replit entry point
const { spawn } = require('child_process');
const express = require('express');

// Create a simple web server to keep the repl alive
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.json({ 
    status: 'Discord Star Bot is running!',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

const server = app.listen(PORT, () => {
  console.log(`Keep-alive server running on port ${PORT}`);
});

// Start the Discord bot
console.log('Starting Discord bot...');
const botProcess = spawn('npm', ['run', 'start'], { stdio: 'inherit' });

botProcess.on('close', (code) => {
  console.log(`Bot process exited with code ${code}`);
  process.exit(code);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down...');
  server.close();
  botProcess.kill('SIGINT');
});