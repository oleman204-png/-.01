import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Shield, LogOut, User as UserIcon, Clock } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
  const [dateTime, setDateTime] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      };
      setDateTime(now.toLocaleDateString('th-TH', options));
    };

    updateDateTime();
    const timer = setInterval(updateDateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-900 text-white shadow-md sticky top-0 z-50 w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col lg:flex-row items-center justify-between gap-2.5">
        
        {/* Left: MOPH Emblem + Agency Name */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* MOPH Thailand Emblem SVG */}
            <div
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-white p-1.5 shadow-sm shrink-0 flex items-center justify-center"
              title="กระทรวงสาธารณสุข"
            >
              <svg viewBox="0 0 64 64" className="w-full h-full" aria-label="ตราโลโก้กระทรวงสาธารณสุข">
                <circle cx="32" cy="32" r="29" fill="#ecfdf5" stroke="#047857" strokeWidth="2.5" />
                {/* Lotus Base */}
                <path d="M16 44 C20 38, 26 38, 32 46 C38 38, 44 38, 48 44 C43 50, 37 52, 32 52 C27 52, 21 50, 16 44 Z" fill="#059669" />
                {/* Winged Caduceus */}
                <path d="M14 23 C20 19, 27 21, 30 26 C24 26, 18 27, 14 23 Z" fill="#d97706" />
                <path d="M50 23 C44 19, 37 21, 34 26 C40 26, 46 27, 50 23 Z" fill="#d97706" />
                <rect x="30.5" y="13" width="3" height="32" rx="1.5" fill="#065f46" />
                <circle cx="32" cy="13" r="3.2" fill="#d97706" />
                <path d="M25 28 C25 32, 39 32, 39 36 C39 40, 26 40, 28 43" fill="none" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M39 28 C39 32, 25 32, 25 36 C25 40, 38 40, 36 43" fill="none" stroke="#047857" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-emerald-200">
                <span className="font-semibold text-amber-300">กระทรวงสาธารณสุข</span>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-white text-xs sm:text-sm">รพ.สต.บ้านต้าย</span>
              </div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                บวร-ใจ <span className="text-xs font-normal text-emerald-100 hidden sm:inline">| ระบบดูแลผู้ป่วยระยะสุดท้ายแบบองค์รวม</span>
              </h1>
            </div>
          </div>

          {/* Mobile Cartoon Volunteer Avatar */}
          <div className="flex lg:hidden items-center shrink-0">
            {!imgError ? (
              <img
                src="/src/assets/images/volunteer_greeting_1797224196364.jpg"
                alt="อสม.ชายและหญิง ยินดีต้อนรับ"
                onError={() => setImgError(true)}
                className="w-10 h-10 rounded-full object-cover border-2 border-emerald-300 shadow-sm"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-emerald-700 border-2 border-emerald-300 flex items-center justify-center text-xs font-bold">
                อสม.
              </div>
            )}
          </div>
        </div>

        {/* Center: Real-time Date & Time (Visible on BOTH mobile and desktop) */}
        <div className="w-full lg:w-auto flex items-center justify-center bg-black/25 px-3.5 py-1.5 rounded-xl text-xs border border-white/10 text-emerald-50 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-emerald-300 mr-2 shrink-0" />
          <span className="truncate">{dateTime || 'กำลังโหลดวันเวลา...'}</span>
        </div>

        {/* Right: Volunteer Greeting Graphic & Auth Status */}
        <div className="flex items-center justify-between w-full lg:w-auto gap-3">
          <div className="hidden lg:flex items-center gap-2.5 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
            {!imgError ? (
              <img
                src="/src/assets/images/volunteer_greeting_1797224196364.jpg"
                alt="อสม.ชายและหญิง ยินดีต้อนรับ"
                onError={() => setImgError(true)}
                className="w-10 h-10 rounded-full object-cover border-2 border-emerald-300 shadow"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-emerald-700 border-2 border-emerald-300 flex items-center justify-center text-xs font-bold">
                อสม.
              </div>
            )}
            <div className="text-left text-xs leading-tight">
              <p className="font-semibold text-white whitespace-nowrap">อสม. ชาย-หญิง</p>
              <p className="text-[11px] text-emerald-200 whitespace-nowrap">สวัสดี ยินดีต้อนรับ</p>
            </div>
          </div>

          {currentUser ? (
            <div className="flex items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
              <div className="text-left lg:text-right min-w-0">
                <p className="text-xs font-semibold text-white flex items-center gap-1 lg:justify-end truncate">
                  {currentUser.role === 'admin' ? (
                    <Shield className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  ) : (
                    <UserIcon className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                  )}
                  <span className="truncate">{currentUser.firstName} {currentUser.lastName}</span>
                </p>
                <p className="text-[11px] text-emerald-200 truncate">{currentUser.position}</p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 shadow-sm whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>ออกจากระบบ</span>
              </button>
            </div>
          ) : (
            <div className="w-full lg:w-auto text-center text-xs bg-emerald-700/60 px-3.5 py-2 rounded-xl border border-emerald-500/40 text-emerald-100 whitespace-nowrap">
              เข้าสู่ระบบเพื่อเริ่มใช้งาน
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
