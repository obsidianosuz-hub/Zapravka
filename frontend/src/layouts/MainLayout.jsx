import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { MapPin, Bell, BellRing, Check, X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const cn = (...inputs) => twMerge(clsx(inputs));

export default function MainLayout() {
  const { selectedBranchId, setSelectedBranchId, t } = useSettings();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  
  // Notification states
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [notifications, setNotifications] = useState([
    {
      id: "alert-1",
      titleKey: "notifications.alert_1_title",
      messageKey: "notifications.alert_1_message",
      timeKey: "notifications.alert_1_time",
      route: "/dashboard",
      unread: true,
      severity: "critical"
    },
    {
      id: "alert-2",
      titleKey: "notifications.alert_2_title",
      messageKey: "notifications.alert_2_message",
      timeKey: "notifications.alert_2_time",
      route: "/yuridik/compliance",
      unread: true,
      severity: "warning"
    }
  ]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      axios.get(`${axios.defaults.baseURL}/api/branches`)
        .then(res => {
          setBranches(res.data.branches || []);
        })
        .catch(err => {
          console.error('Error fetching branches:', err);
        });
    }
  }, [user]);

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
  };

  const handleNotifClick = (e, n) => {
    e.stopPropagation();
    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, unread: false } : item));
    setIsNotifOpen(false);
    setSelectedAlert(n);
  };

  return (
    <div className="flex h-screen w-full bg-white dark:bg-[#090D16] transition-colors duration-200">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header Bar */}
        {user?.role === 'ADMIN' && (
          <header className="bg-white dark:bg-[#0B1120] border-b border-[#E2E8F0] dark:border-[#1E293B] px-8 py-4 flex items-center justify-between transition-colors duration-200 relative z-35">
            <div>
              {/* Left blank or custom logo */}
            </div>
            <div className="flex items-center space-x-4">
              
              {/* Notification Bell */}
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="p-2.5 bg-[#F1F5F9] dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#1E293B] hover:border-[#10B981]/50 dark:hover:border-emerald-500/40 rounded-xl relative hover:scale-105 active:scale-95 transition-all"
                >
                  {unreadCount > 0 ? (
                    <BellRing className="w-5 h-5 text-[#10B981] animate-bounce" />
                  ) : (
                    <Bell className="w-5 h-5 text-[#475569] dark:text-[#94A3B8]" />
                  )}
                  {unreadCount > 0 && (
                    <span className="bg-[#10B981] text-white rounded-full text-[10px] w-4 h-4 flex items-center justify-center absolute -top-1 -right-1 font-bold border border-white dark:border-[#090D16]">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Dropdown Menu */}
                {isNotifOpen && (
                  <div className="bg-[#111827] border border-[#1E293B] shadow-2xl rounded-2xl p-4 w-80 absolute right-0 mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-155 text-[#F8FAFC] space-y-3">
                    <div className="flex items-center justify-between border-b border-[#1E293B] pb-2">
                      <span className="font-bold text-sm">{t('notifications.title')}</span>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[10px] bg-[#161F30] hover:bg-[#1E293B] px-2 py-1 rounded text-emerald-400 font-bold transition-all"
                        >
                          {t('notifications.mark_all_read')}
                        </button>
                      )}
                    </div>
                    
                    <div className="space-y-2 max-h-60 overflow-y-auto divide-y divide-slate-800/50">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-455 text-center py-4">{t('notifications.empty')}</p>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={(e) => handleNotifClick(e, n)}
                            className={cn(
                              "pt-3 first:pt-0 space-y-1.5 pb-2 border-b border-slate-800/40 last:border-b-0 cursor-pointer hover:bg-slate-800/45 p-2 rounded-xl transition-all", 
                              n.unread ? "opacity-100" : "opacity-60"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-base font-bold text-white block">{t(n.titleKey)}</span>
                              <span className="text-xs text-slate-400">{t(n.timeKey)}</span>
                            </div>
                            <p className="text-sm text-slate-200 leading-relaxed">{t(n.messageKey)}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </header>
        )}

        <div className="flex-1 overflow-auto">
          <main className="p-8">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Detailed Modal View */}
      {selectedAlert && (
        <div className="fixed inset-0 w-screen h-screen bg-[#090d16] z-[9999] flex flex-col items-center justify-center p-8 md:p-16 text-white animate-in fade-in duration-150">
          
          {/* Top Right Exit Button */}
          <button
            onClick={() => {
              if (selectedAlert.route) {
                navigate(selectedAlert.route);
              }
              setSelectedAlert(null);
            }}
            className="absolute top-8 right-8 flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-lg shadow-blue-500/10 active:scale-95 transition-all cursor-pointer text-sm"
          >
            <X className="w-4 h-4" />
            <span>{t('notifications.go_to_page')}</span>
          </button>

          {/* Centered warning content */}
          <div className="flex flex-col items-center space-y-6 max-w-3xl w-full">
            
            {/* Category/Severity Badge */}
            <span className={`text-xs font-black uppercase px-3 py-1.5 rounded-md tracking-widest ${
              selectedAlert.severity === 'critical' 
                ? 'bg-red-500/10 text-red-400 border border-red-500/25' 
                : 'bg-amber-500/10 text-amber-400 border border-amber-500/25'
            }`}>
              {selectedAlert.severity === 'critical' ? t('notifications.severity_critical') : t('notifications.severity_warning')}
            </span>

            {/* Large Title */}
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight text-center">
              {t(selectedAlert.titleKey)}
            </h2>

            {/* Message Box */}
            <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800/80 p-8 rounded-2xl text-lg md:text-xl text-slate-200 text-center leading-relaxed shadow-inner">
              {t(selectedAlert.messageKey)}
            </div>

            {/* Timestamp */}
            <span className="text-xs text-slate-450 font-semibold">{t(selectedAlert.timeKey)}</span>

          </div>
        </div>
      )}
    </div>
  );
}
