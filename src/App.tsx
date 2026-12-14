import React, { useState, useEffect } from 'react';
import { User, ExamResult, WhoqolSubmission, PpsRecord, PatientCase, VitalSignRecord } from './types';
import {
  INITIAL_USERS,
  INITIAL_CASES,
  INITIAL_VITAL_SIGNS,
  INITIAL_EXAM_RESULTS,
  INITIAL_WHOQOL_SUBMISSIONS,
  INITIAL_PPS_RECORDS,
} from './data/mockData';
import { Header } from './components/Header';
import { LoginScreen } from './components/LoginScreen';
import { AdminManagementTab } from './components/AdminManagementTab';
import { ExamTab } from './components/ExamTab';
import { WhoqolPpsTab } from './components/WhoqolPpsTab';
import { AdminDashboardTab } from './components/AdminDashboardTab';
import { Users, BookOpen, FileText, BarChart3 } from 'lucide-react';

export default function App() {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bovorn_users_v4');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [cases, setCases] = useState<PatientCase[]>(() => {
    const saved = localStorage.getItem('bovorn_cases_v4');
    return saved ? JSON.parse(saved) : INITIAL_CASES;
  });

  const [vitalSigns, setVitalSigns] = useState<VitalSignRecord[]>(() => {
    const saved = localStorage.getItem('bovorn_vitals_v4');
    return saved ? JSON.parse(saved) : INITIAL_VITAL_SIGNS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bovorn_current_user_v4');
    return saved ? JSON.parse(saved) : null;
  });

  const [activeTab, setActiveTab] = useState<'tab1' | 'tab2' | 'tab3' | 'tab4'>('tab1');

  const [examResults, setExamResults] = useState<ExamResult[]>(() => {
    const saved = localStorage.getItem('bovorn_exam_results_v4');
    return saved ? JSON.parse(saved) : INITIAL_EXAM_RESULTS;
  });

  const [whoqolSubmissions, setWhoqolSubmissions] = useState<WhoqolSubmission[]>(() => {
    const saved = localStorage.getItem('bovorn_whoqol_v4');
    return saved ? JSON.parse(saved) : INITIAL_WHOQOL_SUBMISSIONS;
  });

  const [ppsRecords, setPpsRecords] = useState<PpsRecord[]>(() => {
    const saved = localStorage.getItem('bovorn_pps_v4');
    return saved ? JSON.parse(saved) : INITIAL_PPS_RECORDS;
  });

  useEffect(() => {
    localStorage.setItem('bovorn_users_v4', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bovorn_cases_v4', JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem('bovorn_vitals_v4', JSON.stringify(vitalSigns));
  }, [vitalSigns]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('bovorn_current_user_v4', JSON.stringify(currentUser));
      setActiveTab(currentUser.role === 'admin' ? 'tab4' : 'tab1');
    } else {
      localStorage.removeItem('bovorn_current_user_v4');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('bovorn_exam_results_v4', JSON.stringify(examResults));
  }, [examResults]);

  useEffect(() => {
    localStorage.setItem('bovorn_whoqol_v4', JSON.stringify(whoqolSubmissions));
  }, [whoqolSubmissions]);

  useEffect(() => {
    localStorage.setItem('bovorn_pps_v4', JSON.stringify(ppsRecords));
  }, [ppsRecords]);

  const handleLogin = (user: User) => setCurrentUser(user);
  const handleLogout = () => setCurrentUser(null);

  const handleAddUser = (newUser: User) => setUsers((prev) => [newUser, ...prev]);
  const handleUpdateUser = (updated: User) => setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
  const handleDeleteUser = (userId: string) => setUsers((prev) => prev.filter((u) => u.id !== userId));
  const handleImportUsers = (newUsers: User[]) => setUsers((prev) => [...newUsers, ...prev]);

  const handleAddCase = (newCase: PatientCase) => setCases((prev) => [newCase, ...prev]);
  const handleUpdateCase = (updated: PatientCase) => setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  const handleDeleteCase = (caseId: string) => setCases((prev) => prev.filter((c) => c.id !== caseId));

  const handleAddVitalSign = (rec: VitalSignRecord) => setVitalSigns((prev) => [...prev, rec]);
  const handleSaveExamResult = (result: ExamResult) => setExamResults((prev) => [result, ...prev]);
  const handleSaveWhoqol = (sub: WhoqolSubmission) => setWhoqolSubmissions((prev) => [sub, ...prev]);
  const handleSavePps = (rec: PpsRecord) => setPpsRecords((prev) => [...prev, rec]);

  const handleImportDatabase = (data: { users?: User[] }) => {
    if (data.users && data.users.length > 0) {
      setUsers((prev) => {
        const existingCodes = new Set(prev.map((u) => u.code));
        const merged = [...prev];
        data.users?.forEach((u) => {
          if (!existingCodes.has(u.code)) merged.push(u);
        });
        return merged;
      });
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col">
        <Header currentUser={null} onLogout={handleLogout} />
        <main className="flex-1">
          <LoginScreen users={users} onLogin={handleLogin} />
        </main>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <Header currentUser={currentUser} onLogout={handleLogout} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-5">
        {/* 4-Tab Navigation Bar (100% width buttons on mobile) */}
        <nav
          aria-label="เมนูหลัก"
          className="bg-white p-2 rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 no-print"
        >
          <button
            type="button"
            onClick={() => setActiveTab('tab1')}
            className={`w-full py-3 px-3.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'tab1'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{isAdmin ? 'Tab 1: ผู้ใช้งาน & กลุ่มเป้าหมาย' : 'Tab 1: ทะเบียน Case เยี่ยมบ้าน'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tab2')}
            className={`w-full py-3 px-3.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'tab2'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>Tab 2: แบบประเมินความรู้ (45 ข้อ)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tab3')}
            className={`w-full py-3 px-3.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'tab3'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Tab 3: WHOQOL & PPS</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('tab4')}
            className={`w-full py-3 px-3.5 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
              activeTab === 'tab4'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>{isAdmin ? 'Tab 4: Dashboard & Report' : 'Tab 4: รายงานสัญญาณชีพ Case'}</span>
          </button>
        </nav>

        {/* Active Tab Viewport */}
        <div>
          {activeTab === 'tab1' && (
            <AdminManagementTab
              currentUser={currentUser}
              users={users}
              onAddUser={handleAddUser}
              onUpdateUser={handleUpdateUser}
              onDeleteUser={handleDeleteUser}
              onImportUsers={handleImportUsers}
              cases={cases}
              onAddCase={handleAddCase}
              onUpdateCase={handleUpdateCase}
              onDeleteCase={handleDeleteCase}
            />
          )}

          {activeTab === 'tab2' && (
            <ExamTab
              currentUser={currentUser}
              examResults={examResults}
              onSaveExamResult={handleSaveExamResult}
            />
          )}

          {activeTab === 'tab3' && (
            <WhoqolPpsTab
              currentUser={currentUser}
              cases={cases}
              whoqolSubmissions={whoqolSubmissions}
              onSaveWhoqol={handleSaveWhoqol}
              ppsRecords={ppsRecords}
              onSavePps={handleSavePps}
            />
          )}

          {activeTab === 'tab4' && (
            <AdminDashboardTab
              currentUser={currentUser}
              users={users}
              cases={cases}
              vitalSigns={vitalSigns}
              onAddVitalSign={handleAddVitalSign}
              examResults={examResults}
              whoqolSubmissions={whoqolSubmissions}
              ppsRecords={ppsRecords}
              onImportDatabase={handleImportDatabase}
            />
          )}
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-5 px-4 text-center text-xs mt-8 border-t border-slate-800">
        <p className="font-semibold text-slate-200">
          ระบบ "บวร-ใจ" การพัฒนารูปแบบการดูแลผู้ป่วยระยะสุดท้ายแบบองค์รวมด้วยพลังบ้าน วัด โรงเรียน รพ.สต. และชุมชน
        </p>
        <p className="mt-1">รพ.สต.บ้านต้าย ตำบลโพนจาน อำเภอโพนสวรรค์ จังหวัดนครพนม</p>
      </footer>
    </div>
  );
}
