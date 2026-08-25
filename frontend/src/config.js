const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
export const API_URL = import.meta.env?.VITE_API_BASE_URL || (isLocalhost ? 'http://localhost:3000' : 'http://172.20.10.4:3000');
