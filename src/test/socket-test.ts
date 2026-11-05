import { io } from 'socket.io-client';

const socket = io('http://localhost:3000', {
  auth: {
    token:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjZhZWI0NjJiMGY3OWJiNjk4ZTE3NmExMSIsImlhdCI6MTc5Mzg3ODg3NiwiZXhwIjoxNzkzODgyNDc2fQ.IO2YjVE2gWf-efSwwjZghZQeEzK1Ty3I2rjuvq_lyH8',
    role: 'USER'
  }
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);
});

socket.on('connect_error', error => {
  console.log('Connection failed:', error.message);
});

socket.on('disconnect', () => {
  console.log('Disconnected');
});
