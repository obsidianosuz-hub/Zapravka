import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Lock, KeyRound, Droplets } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function Login() {
  const [activeTab, setActiveTab] = useState('credentials'); // 'credentials' or 'pin'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();
  const pinInputRef = useRef(null);

  const performPinLogin = async (currentPin) => {
    setError('');
    setLoading(true);
    try {
      // For testing Mobile view directly with PIN 3333
      let pinToAuthenticate = currentPin;
      let forceMobile = false;
      if (currentPin === '3333') {
        pinToAuthenticate = '0123'; // Actual Admin PIN
        forceMobile = true;
      }

      const response = await axios.post(`${axios.defaults.baseURL}/api/auth/login`, { pinCode: pinToAuthenticate });
      if (response.data && response.data.user) {
        login(response.data.user);
        if (response.data.user.role === 'ADMIN') {
          if (forceMobile) {
            navigate('/mobile/dashboard');
          } else {
            // Unconditionally go to desktop for 0123 to match user requirement
            navigate('/dashboard');
          }
        } else {
          navigate('/cashier');
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || "Tizimga kirishda xatolik yuz berdi");
      setPinCode('');
      setTimeout(() => {
        if (pinInputRef.current) {
          pinInputRef.current.focus();
        }
      }, 50);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'pin' && pinCode.length === 4 && !loading) {
      performPinLogin(pinCode);
    }
  }, [pinCode, activeTab]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    // Prepare payload based on active tab
    const payload = {};
    if (activeTab === 'credentials') {
      if (!username || !password) {
        setError("Foydalanuvchi nomi va parolni kiriting");
        return;
      }
      payload.username = username;
      payload.password = password;
      
      setLoading(true);
      try {
        const response = await axios.post(`${axios.defaults.baseURL}/api/auth/login`, payload);
        if (response.data && response.data.user) {
          login(response.data.user);
          if (response.data.user.role === 'ADMIN') {
            const isMobile = window.innerWidth < 768 || navigator.userAgent.match(/Mobi/);
            navigate(isMobile ? '/mobile/dashboard' : '/dashboard');
          } else {
            navigate('/cashier');
          }
        }
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.error || "Tizimga kirishda xatolik yuz berdi");
      } finally {
        setLoading(false);
      }
    } else {
      if (!pinCode || pinCode.length < 4) {
        setError("4 xonali PIN-kodni kiriting");
        return;
      }
      performPinLogin(pinCode);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      {/* Main Light Card */}
      <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-3xl shadow-xl shadow-slate-200/70 overflow-hidden relative">
        
        {/* Subtle green top accent bar */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-[#10B981] rounded-b-full shadow-[0_0_20px_rgba(16,185,129,0.45)]"></div>

        <div className="p-8 sm:p-12">
          {/* Branding */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-[#10B981] to-[#059669] rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/25">
              <Droplets className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-[#0F172A] tracking-wide">EcoGas</h2>
            <p className="text-[#64748B] text-sm mt-1">Avtomatlashtirilgan boshqaruv tizimi</p>
          </div>

          {/* Tabbed Interface */}
          <div className="flex p-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl mb-8">
            <button
              type="button"
              onClick={() => { setActiveTab('credentials'); setError(''); }}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300",
                activeTab === 'credentials'
                  ? "bg-[#10B981] text-white shadow-sm shadow-emerald-500/20"
                  : "text-[#475569] hover:text-[#0F172A]"
              )}
            >
              Login va Parol
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('pin'); setError(''); }}
              className={cn(
                "flex-1 py-2.5 text-sm font-medium rounded-lg transition-all duration-300",
                activeTab === 'pin'
                  ? "bg-[#10B981] text-white shadow-sm shadow-emerald-500/20"
                  : "text-[#475569] hover:text-[#0F172A]"
              )}
            >
              PIN-kod
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium text-center">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            
            {activeTab === 'credentials' ? (
              <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                <div>
                  <label className="block text-sm font-medium text-[#334155] mb-1.5 pl-1">
                    Gmail (gmailni yoz)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#10B981] text-[#64748B]">
                      <User className="h-5 w-5" />
                    </div>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3.5 border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] rounded-xl placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25 focus:border-[#10B981] focus:bg-white transition-all"
                      placeholder="admin@ecogas.uz yoki admin"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#334155] mb-1.5 pl-1">
                    Parol (parolini yoz)
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#10B981] text-[#64748B]">
                      <Lock className="h-5 w-5" />
                    </div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3.5 border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] rounded-xl placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25 focus:border-[#10B981] focus:bg-white transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 flex flex-col items-center">
                <label className="block text-sm font-medium text-[#334155] mb-4">
                  Pin (pin parol yoz)
                </label>
                <div className="relative group w-full max-w-[240px]">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-[#10B981] text-[#64748B]">
                    <KeyRound className="h-6 w-6" />
                  </div>
                  <input
                    type="password"
                    ref={pinInputRef}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    className="block w-full pl-12 pr-4 py-4 border border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A] rounded-xl placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25 focus:border-[#10B981] focus:bg-white transition-all text-center text-3xl tracking-[0.5em] font-mono"
                    placeholder="----"
                    maxLength={4}
                    autoFocus
                    disabled={loading}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full relative overflow-hidden group py-4 px-4 rounded-xl font-semibold text-white bg-[#10B981] hover:bg-[#047857] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-[#10B981] transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-600/35"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-[#10B981] via-[#34D399] to-[#059669] -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] opacity-40"></div>
              <span className="relative flex items-center justify-center space-x-2">
                {loading ? 'Tekshirilmoqda...' : 'Tizimga kirish'}
              </span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
