import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Clock, UserCheck, UserX, UserSquare2, Plus, Pencil, Trash2, Mail, Phone, Send, ShieldAlert, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function MobileEmployees() {
  const [employees, setEmployees] = useState([]);
  const [activeShift, setActiveShift] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [role, setRole] = useState('CASHIER');
  const [telegramHandle, setTelegramHandle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get(`${axios.defaults.baseURL}/api/auth/users`);
      setEmployees(res.data);
    } catch (err) {
      console.error("Failed to fetch employees", err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await fetchEmployees();
        const shiftRes = await axios.get(`${axios.defaults.baseURL}/api/shifts/active`).catch(() => ({ data: null }));
        setActiveShift(shiftRes.data);
      } catch (err) {
        console.error("Ma'lumotlarni yuklashda xato:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddEmployee = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (!name || !username || (!editingId && !password) || !pinCode) {
      setFormError("Barcha majburiy maydonlarni to'ldiring");
      return;
    }

    if (pinCode.length !== 4) {
      setFormError("PIN-kod roppa-rosa 4 xonali bo'lishi lozim");
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        // Update user
        const res = await axios.put(`${axios.defaults.baseURL}/api/auth/users/${editingId}`, {
          name, username, password, pinCode, role, email, phone, telegramHandle
        });
        setEmployees(prev => prev.map(emp => emp.id === editingId ? res.data.user : emp));
      } else {
        // Create user
        const res = await axios.post(`${axios.defaults.baseURL}/api/auth/users`, {
          name, username, password, pinCode, role, email, phone, telegramHandle
        });
        setEmployees(prev => [...prev, res.data.user]);
      }
      
      // Reset form
      resetForm();
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.error || "Xodim qo'shishda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditClick = (emp) => {
    setEditingId(emp.id);
    setName(emp.name || '');
    setUsername(emp.username || '');
    setPassword(''); // leave empty to not change
    setPinCode(emp.pinCode || '');
    setRole(emp.role || 'CASHIER');
    setTelegramHandle(emp.telegramHandle || '');
    setEmail(emp.email || '');
    setPhone(emp.phone || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleDeleteEmployee = async (id) => {
    if (window.confirm("Rostdan ham bu xodimni o'chirmoqchimisiz?")) {
      try {
        await axios.delete(`${axios.defaults.baseURL}/api/auth/users/${id}`);
        setEmployees(prev => prev.filter(emp => emp.id !== id));
      } catch (err) {
        console.error("Xodimni o'chirishda xatolik", err);
        alert(err.response?.data?.error || "Xodimni o'chirishda xatolik yuz berdi");
      }
    }
  };

  const resetForm = () => {
    setName('');
    setUsername('');
    setPassword('');
    setPinCode('');
    setRole('CASHIER');
    setTelegramHandle('');
    setEmail('');
    setPhone('');
    setEditingId(null);
    setFormError('');
    setIsModalOpen(false);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64"><span className="animate-spin text-blue-500 w-8 h-8 rounded-full border-4 border-blue-500 border-t-transparent"></span></div>;
  }

  const activeCashierId = activeShift?.userId;

  return (
    <div className="space-y-6 pb-4">
      
      {/* ── Header & Action Button ── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Xodimlar</h1>
          <p className="text-[10px] text-slate-400 mt-0.5">Tizim foydalanuvchilari va xodimlarni boshqarish</p>
        </div>
        <button 
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-600/30 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Xodim qo'shish</span>
        </button>
      </div>

      {/* ── Active Shift Status ── */}
      <div className={`rounded-3xl p-4 border flex items-center justify-between ${activeShift ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-slate-900 border-slate-800'}`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${activeShift ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-800 text-slate-400'}`}>
            <UserSquare2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-slate-400 font-bold text-[10px] uppercase tracking-wider mb-0.5">Joriy Smena</h3>
            <p className="text-sm font-black text-white">{activeShift ? 'Smena Ochiq (Faol)' : 'Smena Yopiq'}</p>
          </div>
        </div>
        {activeShift && (
          <div className="text-right">
            <div className="flex items-center gap-1.5 justify-end mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] font-bold text-indigo-300">FAOL</span>
            </div>
            <p className="text-[10px] text-indigo-200/70">{new Date(activeShift.startTime).toLocaleTimeString()}</p>
          </div>
        )}
      </div>

      {/* ── Employee Cards List ── */}
      <div className="space-y-4">
        {employees.length === 0 ? (
          <div className="text-center p-8 bg-slate-900 rounded-3xl border border-slate-800">
             <p className="text-slate-400 text-sm">Hozircha xodimlar topilmadi</p>
          </div>
        ) : employees.map(user => {
          const isAdmin = user.role === 'ADMIN';
          const isOnline = activeCashierId === user.id;

          return (
            <div key={user.id} className={cn(
              "bg-slate-900/80 border rounded-3xl p-4 relative overflow-hidden transition-all",
              isOnline ? "border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.05)]" : "border-slate-800/80"
            )}>
              {/* Online Indicator */}
              {isOnline && <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>}

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {/* Avatar */}
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg uppercase",
                    isAdmin ? "bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-red-900/20" : 
                    "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-900/20"
                  )}>
                    {user.name ? user.name.split(' ').map(n => n[0]).join('') : user.username.substring(0, 2)}
                  </div>
                  
                  {/* Name & Role */}
                  <div>
                    <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                      {user.name || user.username}
                      {isOnline && <UserCheck className="w-4 h-4 text-emerald-400" />}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-500">ID: <span className="font-mono text-slate-400">000{user.id}</span></span>
                      <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                      <span className="text-[10px] text-slate-400">@{user.username}</span>
                    </div>
                  </div>
                </div>

                {/* Role Badge */}
                <div className={cn(
                  "px-2.5 py-1 rounded-lg flex items-center gap-1",
                  isAdmin ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"
                )}>
                  {isAdmin ? <ShieldAlert className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  <span className="text-[10px] font-bold uppercase tracking-wider">{isAdmin ? 'Administrator' : 'Kassir'}</span>
                </div>
              </div>

              {/* Contact Info Grid */}
              <div className="grid grid-cols-1 gap-2 bg-slate-950/50 rounded-2xl p-3 border border-slate-800/50 mb-4">
                {user.phone && (
                  <div className="flex items-center gap-3 text-xs">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-300 font-medium">{user.phone}</span>
                  </div>
                )}
                {user.telegramHandle && (
                  <div className="flex items-center gap-3 text-xs">
                    <Send className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-slate-300 font-medium">{user.telegramHandle}</span>
                  </div>
                )}
                {user.email && (
                  <div className="flex items-center gap-3 text-xs">
                    <Mail className="w-3.5 h-3.5 text-slate-500" />
                    <span className="text-slate-300 font-medium">{user.email}</span>
                  </div>
                )}
                {!user.phone && !user.telegramHandle && !user.email && (
                  <div className="text-xs text-slate-500 italic">Qo'shimcha ma'lumot kiritilmagan</div>
                )}
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-end gap-2 border-t border-slate-800/80 pt-3">
                <button onClick={() => handleEditClick(user)} className="flex items-center justify-center p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
                <button onClick={() => handleDeleteEmployee(user.id)} className="flex items-center justify-center p-2 rounded-xl bg-red-500/10 text-red-400 hover:text-red-300 hover:bg-red-500/20 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })}
      </div>
      
      {/* ── Add/Edit Employee Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-all overflow-y-auto">
          <div className="bg-slate-900 w-full sm:w-[400px] rounded-t-3xl sm:rounded-3xl border border-slate-800 p-5 shadow-2xl animate-in slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-5 sticky top-0 bg-slate-900 z-10 py-2">
              <h3 className="text-lg font-black text-white">{editingId ? "Xodimni Tahrirlash" : "Yangi Xodim Qo'shish"}</h3>
              <button onClick={resetForm} className="p-2 bg-slate-800 text-slate-400 rounded-xl hover:text-white">
                <UserX className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleAddEmployee} className="space-y-4">
              {formError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-semibold text-center">
                  {formError}
                </div>
              )}
              
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Ism va Familiya *</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="off"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                  placeholder="Masalan: Aliyev Vali" 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Login *</label>
                  <input 
                    type="text" 
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
                    autoComplete="off"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                    placeholder="@login" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">PIN Kod *</label>
                  <input 
                    type="password" 
                    required
                    maxLength={4} 
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    autoComplete="new-password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none text-center font-mono tracking-widest" 
                    placeholder="****" 
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">
                  Parol {editingId && "(O'zgartirish uchun)"} *
                </label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"}
                    required={!editingId}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-4 pr-10 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                    placeholder="••••••••" 
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Telegram Username</label>
                  <input 
                    type="text" 
                    value={telegramHandle}
                    onChange={(e) => {
                      let val = e.target.value;
                      if (val && !val.startsWith('@')) val = '@' + val;
                      setTelegramHandle(val);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                    placeholder="@username" 
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Telefon raqam</label>
                  <input 
                    type="text" 
                    value={phone}
                    onChange={(e) => {
                      let val = e.target.value;
                      if (!val) { setPhone(''); return; }
                      let digits = val.replace(/\D/g, '');
                      if (digits.length > 0 && !digits.startsWith('998')) {
                        if (digits.length <= 9) digits = '998' + digits;
                      }
                      let formatted = '+998';
                      let rest = digits.slice(3);
                      if (rest.length > 0) formatted += ' ' + rest.slice(0, 2);
                      if (rest.length > 2) formatted += ' ' + rest.slice(2, 5);
                      if (rest.length > 5) formatted += ' ' + rest.slice(5, 7);
                      if (rest.length > 7) formatted += ' ' + rest.slice(7, 9);
                      setPhone(formatted);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                    placeholder="+998 90..." 
                    maxLength={17}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Email Manzil</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:border-blue-500 outline-none" 
                  placeholder="xodim@ecogas.uz" 
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 block">Rolni Tanlang</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('CASHIER')}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all border-2",
                      role === 'CASHIER' ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" : "border-slate-800 text-slate-400 hover:border-slate-700"
                    )}
                  >
                    Kassir
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('ADMIN')}
                    className={cn(
                      "py-2.5 rounded-xl text-xs font-bold transition-all border-2",
                      role === 'ADMIN' ? "bg-rose-500/10 border-rose-500 text-rose-400" : "border-slate-800 text-slate-400 hover:border-slate-700"
                    )}
                  >
                    Administrator
                  </button>
                </div>
              </div>
              
              <button 
                type="submit" 
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-900/30 transition-all mt-4 disabled:opacity-50"
              >
                {submitting ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
