import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import axios from 'axios';
import { Capacitor } from '@capacitor/core';

import { API_URL } from './config.js';

// Global API Base URL Configuration (Hardcoded for single server sync)
axios.defaults.baseURL = API_URL;

import { io } from 'socket.io-client';

export const socket = io(API_URL);
socket.on('connect', () => {
  console.log('[SOCKET] Connected to server for real-time sync:', socket.id);
});
socket.on('dataUpdate', (data) => {
  console.log('[SOCKET] Received dataUpdate:', data);
  // Dispatch a global event so components can listen and refresh
  window.dispatchEvent(new CustomEvent('app-data-update', { detail: data }));
});

import App from './App.jsx'
import { ThemeProvider } from './context/ThemeContext'
import { SettingsProvider } from './context/SettingsContext'
import { AuthProvider } from './context/AuthContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <SettingsProvider>
          <App />
        </SettingsProvider>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>,
)
