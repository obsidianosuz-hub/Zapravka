import axios from 'axios';

const initDB = () => {
  if (!localStorage.getItem('mock_db_initialized')) {
    localStorage.setItem('mock_users', JSON.stringify([
      { id: 1, username: 'admin', role: 'ADMIN', pinCode: '0123', password: 'admin' },
      { id: 2, username: 'cashier', role: 'CASHIER', pinCode: '1111', password: '1111' }
    ]));
    localStorage.setItem('mock_branches', JSON.stringify([
      { id: 1, name: 'EcoGas Asosiy' }
    ]));
    localStorage.setItem('mock_dispensers', JSON.stringify([
      { id: 1, dispenserNumber: 1, status: 'IDLE', fuelType: { name: 'METHANE' } },
      { id: 2, dispenserNumber: 2, status: 'IDLE', fuelType: { name: 'METHANE' } }
    ]));
    localStorage.setItem('mock_orders', JSON.stringify([]));
    localStorage.setItem('mock_shifts', JSON.stringify([]));
    localStorage.setItem('mock_logs', JSON.stringify([]));
    localStorage.setItem('mock_db_initialized', 'true');
  }
};

initDB();

const getDB = (key) => JSON.parse(localStorage.getItem(`mock_${key}`) || '[]');
const setDB = (key, data) => localStorage.setItem(`mock_${key}`, JSON.stringify(data));

// Override Axios
const originalGet = axios.get;
const originalPost = axios.post;
const originalPut = axios.put;
const originalDelete = axios.delete;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

axios.post = async (url, data, config) => {
  await delay(300);
  console.log('MOCK POST', url, data);

  if (url.includes('/api/auth/login')) {
    const users = getDB('users');
    let user = null;
    if (data && data.pinCode) {
      user = users.find(u => u.pinCode === data.pinCode);
    } else if (data && data.username) {
      user = users.find(u => u.username === data.username && u.password === data.password);
    }
    if (user) {
      return { data: { user } };
    }
    throw { response: { data: { error: 'Noto\'g\'ri login, parol yoki PIN-kod' } } };
  }

  if (url.includes('/api/shifts/open')) {
    const shifts = getDB('shifts');
    const newShift = { id: Date.now(), ...data, status: 'OPEN', startTime: new Date().toISOString() };
    shifts.push(newShift);
    setDB('shifts', shifts);
    return { data: newShift };
  }

  if (url.includes('/api/shifts/close')) {
    const shifts = getDB('shifts');
    const index = shifts.findIndex(s => s.status === 'OPEN');
    if (index >= 0) {
      shifts[index].status = 'CLOSED';
      shifts[index].endTime = new Date().toISOString();
      setDB('shifts', shifts);
    }
    return { data: { success: true } };
  }

  if (url.includes('/api/orders/create')) {
    const orders = getDB('orders');
    const newOrder = { id: Date.now(), ...data, status: 'PENDING', createdAt: new Date().toISOString() };
    orders.push(newOrder);
    setDB('orders', orders);
    return { data: newOrder };
  }

  if (url.includes('/api/orders/confirm')) {
    const orders = getDB('orders');
    const order = orders.find(o => o.id === data.orderId);
    if (order) order.status = 'COMPLETED';
    setDB('orders', orders);
    return { data: { success: true } };
  }

  return originalPost(url, data, config);
};

axios.get = async (url, config) => {
  await delay(100);
  console.log('MOCK GET', url);

  if (url.includes('/api/auth/users') || url.includes('/api/users')) {
    return { data: getDB('users') };
  }

  if (url.includes('/api/branches')) {
    return { data: getDB('branches') };
  }

  if (url.includes('/api/orders')) {
    return { data: getDB('orders') };
  }

  if (url.includes('/api/shifts/active')) {
    const shifts = getDB('shifts');
    const active = shifts.find(s => s.status === 'OPEN');
    if (active) return { data: active };
    throw { response: { status: 404 } };
  }

  if (url.includes('/api/dashboard/live')) {
    return {
      data: {
        activeDispensers: getDB('dispensers'),
        todaySales: getDB('orders').reduce((acc, o) => acc + (o.totalAmount || 0), 0),
        activeShift: getDB('shifts').find(s => s.status === 'OPEN') || null,
        totalVolume: getDB('orders').reduce((acc, o) => acc + (o.volume || 0), 0)
      }
    };
  }

  if (url.includes('/api/dashboard/stats')) {
    return {
      data: {
        totalRevenue: 5000000,
        totalVolume: 1200,
        ordersCount: getDB('orders').length,
        chartData: [],
        fuelSplit: {
          METHANE: { volume_m3: 1000, total_revenue: 3000000, avg_kwh_per_m3: 0.5 },
          PROPANE: { volume_l: 200, total_revenue: 1000000 },
          ELECTRIC: { volume_l: 500, total_revenue: 1000000 },
          AI_80: { volume_l: 0, total_revenue: 0 },
          AI_92: { volume_l: 0, total_revenue: 0 },
          AI_95: { volume_l: 0, total_revenue: 0 },
          AI_98: { volume_l: 0, total_revenue: 0 },
          AI_100: { volume_l: 0, total_revenue: 0 }
        },
        gasPaymentSplit: {
          BANK_CARD: { percentage: 40, amount: 2000000 },
          CASH: { percentage: 50, amount: 2500000 },
          MIXED: { percentage: 10, amount: 500000 }
        },
        petrolPaymentSplit: {
          BANK_CARD: { percentage: 0, amount: 0 },
          CASH: { percentage: 0, amount: 0 },
          MIXED: { percentage: 0, amount: 0 }
        },
        electricPaymentSplit: {
          BANK_CARD: { percentage: 40, amount: 400000 },
          CASH: { percentage: 60, amount: 600000 },
          MIXED: { percentage: 0, amount: 0 }
        }
      }
    };
  }

  if (url.includes('/api/payment/status')) {
    return { data: { status: 2 } }; // Click confirmed status
  }

  return originalGet(url, config);
};

axios.put = async (url, data, config) => {
  await delay(200);
  console.log('MOCK PUT', url, data);
  
  if (url.includes('/api/dispensers/')) {
    // /api/dispensers/:dispNumber/status
    const parts = url.split('/');
    const statusPart = parts[parts.length - 1];
    if (statusPart === 'status') {
       const dispNumber = parseInt(parts[parts.length - 2]);
       const dispensers = getDB('dispensers');
       const disp = dispensers.find(d => d.dispenserNumber === dispNumber);
       if (disp) disp.status = data.status;
       setDB('dispensers', dispensers);
       return { data: disp };
    }
  }
  
  return originalPut(url, data, config);
};

axios.delete = async (url, config) => {
  console.log('MOCK DELETE', url);
  return { data: { success: true } };
};

console.log('Mock Backend Intercepting Axios Requests!');
