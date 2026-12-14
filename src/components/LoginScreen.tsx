import React, { useState } from 'react';
import { User } from '../types';
import { Shield, User as UserIcon, Lock, LogIn, AlertCircle, Heart, Eye, EyeOff } from 'lucide-react';

interface LoginScreenProps {
  users: User[];
  onLogin: (user: User) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ users, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('กรุณากรอกชื่อผู้ใช้งานและรหัสผ่านให้ครบถ้วน');
      return;
    }

    const found = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );

    if (found) {
      onLogin(found);
    } else {
      setError('ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง กรุณาตรวจสอบอีกครั้ง');
    }
  };

  const handleQuickLogin = (uname: string, pass: string) => {
    const found = users.find(
      (u) => u.username.toLowerCase() === uname.toLowerCase() && u.password === pass
    );
    if (found) {
      onLogin(found);
    }
  };

  return (
    <div className="min-h-[calc(100vh-110px)] bg-gradient-to-br from-emerald-50 via-teal-50 to-slate-100 flex items-center justify-center p-3 sm:p-6">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200 grid grid-cols-1 lg:grid-cols-2">
        
        {/* Left Column: Illustration & Project Identity */}
        <div className="p-6 sm:p-8 bg-gradient-to-br from-emerald-800 to-teal-900 text-white flex flex-col justify-between gap-5">
          <div>
            <p className="text-xs font-medium text-emerald-200 mb-2">
              รพ.สต.บ้านต้าย · ตำบลโพนจาน · อำเภอโพนสวรรค์ · จังหวัดนครพนม
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">
              ระบบสุขภาพดิจิทัล "บวร-ใจ"
            </h2>
            <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
              การพัฒนารูปแบบการดูแลผู้ป่วยระยะสุดท้ายแบบองค์รวม ด้วยพลังบ้าน วัด โรงเรียน โรงพยาบาลส่งเสริมสุขภาพและชุมชนมีส่วนร่วม
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden shadow-lg border border-emerald-600/40 bg-emerald-950/50">
            {!imgError ? (
              <img
                src="/src/assets/images/home_visit_team_1797256627702.jpg"
                alt="การติดตามเยี่ยมผู้ป่วยระยะสุดท้าย เยี่ยมบ้านโดยทีมสหวิชาชีพในชุมชน"
                onError={() => setImgError(true)}
                className="w-full h-52 sm:h-60 object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-52 flex flex-col items-center justify-center p-6 text-center bg-emerald-900/60">
                <Heart className="w-10 h-10 text-emerald-300 mb-2" />
                <p className="text-xs text-emerald-100">ทีมสหวิชาชีพและ อสม. เยี่ยมบ้านดูแลผู้ป่วยระยะสุดท้าย</p>
              </div>
            )}
            <div className="bg-black/45 px-3 py-2 text-center text-xs text-emerald-100">
              การติดตามเยี่ยมผู้ป่วยระยะสุดท้าย เยี่ยมบ้านโดยทีมสหวิชาชีพในชุมชน
            </div>
          </div>

          <div className="text-xs text-emerald-200 flex items-center gap-2">
            <Heart className="w-4 h-4 text-rose-300 shrink-0" />
            <span>เชื่อมโยงพลัง บ้าน · วัด · โรงเรียน · รพ.สต. · ชุมชน</span>
          </div>
        </div>

        {/* Right Column: Login Form (Does not reveal user's real name prior to login) */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-xl font-bold text-slate-900">เข้าสู่ระบบใช้งาน</h3>
            <p className="text-xs text-slate-500 mt-1">
              กรุณากรอกชื่อผู้ใช้งานและรหัสผ่านของคุณเพื่อเข้าสู่ระบบตามสิทธิ์
            </p>
          </div>

          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-username" className="block text-xs font-semibold text-slate-700 mb-1.5">
                ชื่อผู้ใช้งาน (User)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input
                  id="login-username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="กรอกชื่อผู้ใช้งาน"
                  autoComplete="username"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                รหัสผ่าน (Password)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>เข้าสู่ระบบ</span>
            </button>
          </form>

          {/* Role-based Quick Access Demo (without revealing real names) */}
          <div className="mt-7 pt-5 border-t border-slate-100 space-y-2.5">
            <p className="text-xs font-medium text-slate-500 text-center">
              เข้าสู่ระบบด่วนตามสิทธิ์ (ทดลองใช้งาน)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'admin1234')}
                className="w-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Shield className="w-4 h-4 text-amber-600 shrink-0" />
                <span>สิทธิ์ Admin</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('chanpen', '123456')}
                className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 py-3 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <UserIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>สิทธิ์ User (อสม./ทีมดูแล)</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
