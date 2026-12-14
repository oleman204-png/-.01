import React, { useState } from 'react';
import { User, UserRole, PatientCase } from '../types';
import { VILLAGES } from '../data/mockData';
import { CaseIntakeSection } from './CaseIntakeSection';
import { Users, Plus, Edit, Trash2, Upload, Download, Search, Shield, User as UserIcon, X, Check, Eye, EyeOff, Image as ImageIcon } from 'lucide-react';
import * as XLSX from 'xlsx';

interface AdminManagementTabProps {
  currentUser: User;
  users: User[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (userId: string) => void;
  onImportUsers: (newUsers: User[]) => void;
  cases: PatientCase[];
  onAddCase: (newCase: PatientCase) => void;
  onUpdateCase: (updated: PatientCase) => void;
  onDeleteCase: (caseId: string) => void;
}

export const AdminManagementTab: React.FC<AdminManagementTabProps> = ({
  currentUser,
  users,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  onImportUsers,
  cases,
  onAddCase,
  onUpdateCase,
  onDeleteCase,
}) => {
  const isAdmin = currentUser.role === 'admin';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] = useState<User | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Form states
  const [code, setCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [position, setPosition] = useState('อาสาสมัครสาธารณสุข (อสม.)');
  const [village, setVillage] = useState(VILLAGES[3]);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showFormPassword, setShowFormPassword] = useState(false);
  const [profileImage, setProfileImage] = useState('');
  const [role, setRole] = useState<UserRole>('user');

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 4000);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setCode(`VOL${Math.floor(100 + Math.random() * 900)}`);
    setFirstName('');
    setLastName('');
    setPosition('อาสาสมัครสาธารณสุข (อสม.)');
    setVillage(VILLAGES[3]);
    setUsername('');
    setPassword('123456');
    setShowFormPassword(false);
    setProfileImage('');
    setRole('user');
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setCode(user.code);
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setPosition(user.position);
    setVillage(user.village || VILLAGES[3]);
    setUsername(user.username);
    setPassword(user.password || '123456');
    setShowFormPassword(false);
    setProfileImage(user.profileImage || '');
    setRole(user.role);
    setIsModalOpen(true);
  };

  // Real client-side profile image upload & resize
  const handleProfileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 160;
        const scale = Math.min(maxSide / img.width, maxSide / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setProfileImage(canvas.toDataURL('image/jpeg', 0.8));
        }
      };
      if (typeof ev.target?.result === 'string') {
        img.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !username.trim()) return;

    const userData: User = {
      id: editingUser ? editingUser.id : `u_${Date.now()}`,
      code: code.trim() || `USR${Math.floor(100 + Math.random() * 900)}`,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      position: position.trim(),
      village,
      username: username.trim(),
      password,
      profileImage,
      role,
    };

    if (editingUser) {
      onUpdateUser(userData);
      showToast(`อัปเดตข้อมูล ${userData.firstName} ${userData.lastName} เรียบร้อยแล้ว`);
    } else {
      onAddUser(userData);
      showToast(`เพิ่มผู้ใช้งาน ${userData.firstName} ${userData.lastName} เรียบร้อยแล้ว`);
    }
    setIsModalOpen(false);
  };

  const handleExportExcel = () => {
    const dataToExport = users.map((u, idx) => ({
      ลำดับ: idx + 1,
      รหัสประจำตัว: u.code,
      ชื่อ: u.firstName,
      นามสกุล: u.lastName,
      ตำแหน่ง: u.position,
      หมู่บ้าน: u.village,
      ชื่อผู้ใช้งาน: u.username,
      สิทธิ์การใช้งาน: u.role,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
    XLSX.writeFile(workbook, `รายชื่อผู้ใช้งาน_บวรใจ_รพสตบ้านต้าย_${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast('ส่งออกไฟล์ Excel รายชื่อผู้ใช้งานเรียบร้อยแล้ว');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as Record<string, unknown>[];

        const importedUsers: User[] = data.map((row, idx) => ({
          id: `imp_${Date.now()}_${idx}`,
          code: String(row['รหัสประจำตัว'] || row['รหัส'] || `IMP${idx + 1}`),
          firstName: String(row['ชื่อ'] || 'ไม่ระบุ'),
          lastName: String(row['นามสกุล'] || row['สกุล'] || ''),
          position: String(row['ตำแหน่ง'] || 'อาสาสมัครสาธารณสุข (อสม.)'),
          village: String(row['หมู่บ้าน'] || VILLAGES[3]),
          username: String(row['ชื่อผู้ใช้งาน'] || `user_${Date.now()}_${idx}`),
          password: '123456',
          role: String(row['สิทธิ์การใช้งาน'] || '').toLowerCase() === 'admin' ? 'admin' : 'user',
          profileImage: '',
        }));

        if (importedUsers.length > 0) {
          onImportUsers(importedUsers);
          showToast(`นำเข้าข้อมูลผู้ใช้งานสำเร็จ ${importedUsers.length} รายการ`);
        }
      } catch {
        showToast('ไม่สามารถอ่านไฟล์ Excel ได้ กรุณาตรวจสอบรูปแบบไฟล์');
      }
    };
    reader.readAsBinaryString(file);
    e.target.value = '';
  };

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVillage = selectedVillage === 'ALL' || u.village === selectedVillage;
    return matchesSearch && matchesVillage;
  });

  const renderAvatar = (u: User) => {
    if (u.profileImage) {
      return (
        <img
          src={u.profileImage}
          alt={`${u.firstName} ${u.lastName}`}
          className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
          referrerPolicy="no-referrer"
        />
      );
    }
    const initials = (u.firstName?.charAt(0) || '') + (u.lastName?.charAt(0) || '');
    return (
      <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center justify-center font-bold text-xs shrink-0">
        {initials || 'อสม'}
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {statusMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* PART 1: ADMIN ONLY - CRUD Users */}
      {isAdmin && (
        <section className="space-y-4">
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>ส่วนที่ 1: จัดการรายชื่อ อสม. / พยาบาล / CG (เฉพาะ Admin)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                เพิ่ม แก้ไข ลบรายชื่อ อัปโหลดรูปโปรไฟล์ และนำเข้า/ส่งออกไฟล์ Excel (.xlsx)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full lg:w-auto">
              <button
                type="button"
                onClick={openAddModal}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>เพิ่มผู้ใช้งาน</span>
              </button>

              <button
                type="button"
                onClick={handleExportExcel}
                className="w-full bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>ส่งออก Excel</span>
              </button>

              <label className="w-full bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>นำเข้า Excel</span>
                <input type="file" accept=".xlsx, .xls" onChange={handleImportExcel} className="hidden" />
              </label>
            </div>
          </div>

          {/* Search & Village Filter (Full width inputs) */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="ค้นหาด้วยชื่อ, รหัสประจำตัว, ตำแหน่ง..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            <select
              value={selectedVillage}
              onChange={(e) => setSelectedVillage(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            >
              <option value="ALL">ทุกหมู่บ้าน (ทั้งหมด 14 ตัวเลือก)</option>
              {VILLAGES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                    <th className="p-3.5">ผู้ใช้งาน</th>
                    <th className="p-3.5">รหัส</th>
                    <th className="p-3.5">ตำแหน่ง</th>
                    <th className="p-3.5">หมู่บ้าน</th>
                    <th className="p-3.5">Username</th>
                    <th className="p-3.5">สิทธิ์</th>
                    <th className="p-3.5 text-center">จัดการ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400">
                        ไม่พบข้อมูลผู้ใช้งานที่ค้นหา
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            {renderAvatar(u)}
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate">
                                {u.firstName} {u.lastName}
                              </p>
                              <p className="text-[11px] text-slate-500 font-mono">{u.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-mono text-slate-600 tabular-nums">{u.code}</td>
                        <td className="p-3.5 text-slate-700">{u.position}</td>
                        <td className="p-3.5 text-slate-600">{u.village}</td>
                        <td className="p-3.5 font-mono text-slate-600">{u.username}</td>
                        <td className="p-3.5">
                          <span className="inline-flex items-center gap-1 font-semibold text-xs">
                            {u.role === 'admin' ? (
                              <>
                                <Shield className="w-3.5 h-3.5 text-amber-600" />
                                <span className="text-amber-800">Admin</span>
                              </>
                            ) : (
                              <>
                                <UserIcon className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-800">User</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="p-3.5 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(u)}
                              className="bg-sky-50 hover:bg-sky-100 text-sky-700 p-2 rounded-lg transition-colors"
                              title="แก้ไขข้อมูล"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUser(u)}
                              className="bg-rose-50 hover:bg-rose-100 text-rose-700 p-2 rounded-lg transition-colors"
                              title="ลบผู้ใช้งาน"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* PART 2: EVERYONE - Case Intake & Auto Duration Calculation */}
      <CaseIntakeSection
        cases={cases}
        currentUser={currentUser}
        onAddCase={(c) => {
          onAddCase(c);
          showToast(`เพิ่มรายชื่อกลุ่มเป้าหมาย ${c.fullName} เรียบร้อยแล้ว`);
        }}
        onUpdateCase={(c) => {
          onUpdateCase(c);
          showToast(`อัปเดตข้อมูล ${c.fullName} เรียบร้อยแล้ว`);
        }}
        onDeleteCase={(id) => {
          onDeleteCase(id);
          showToast('ลบข้อมูลกลุ่มเป้าหมายเรียบร้อยแล้ว');
        }}
      />

      {/* Delete Confirmation Modal */}
      {confirmDeleteUser && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 space-y-4 border border-slate-200">
            <h4 className="text-base font-bold text-slate-900">ยืนยันการลบผู้ใช้งาน</h4>
            <p className="text-xs text-slate-600">
              คุณต้องการลบรายชื่อ <strong>{confirmDeleteUser.firstName} {confirmDeleteUser.lastName}</strong> ออกจากระบบใช่หรือไม่?
            </p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteUser(null)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteUser(confirmDeleteUser.id);
                  showToast(`ลบผู้ใช้งาน ${confirmDeleteUser.firstName} เรียบร้อยแล้ว`);
                  setConfirmDeleteUser(null);
                }}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-xs"
              >
                ยืนยันการลบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
            <div className="bg-emerald-800 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>{editingUser ? 'แก้ไขข้อมูลผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-emerald-100 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              {/* Profile Image Upload */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt="ตัวอย่างโปรไฟล์"
                    className="w-16 h-16 rounded-full object-cover border-2 border-emerald-500 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}
                <div className="w-full space-y-1.5">
                  <label className="block font-semibold text-slate-700">อัปโหลดรูปโปรไฟล์ (Profile Image)</label>
                  <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 border border-slate-300 rounded-xl font-semibold text-slate-700 cursor-pointer transition-colors">
                    <Upload className="w-4 h-4 text-emerald-600" />
                    <span>เลือกรูปภาพจากเครื่อง</span>
                    <input type="file" accept="image/*" onChange={handleProfileUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รหัสประจำตัว</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">สิทธิ์การใช้งาน (Role)</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  >
                    <option value="user">User (อสม./พยาบาล/CG)</option>
                    <option value="admin">Admin (ผู้ดูแลระบบ)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ชื่อจริง</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">นามสกุล</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">ตำแหน่ง</label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="เช่น อาสาสมัครสาธารณสุข (อสม.), พยาบาล, ผู้นำชุมชน, CG"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">หมู่บ้าน</label>
                <select
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                >
                  {VILLAGES.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ชื่อผู้ใช้งาน (Username)</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รหัสผ่าน (ซ่อนจุดดำ)</label>
                  <div className="relative">
                    <input
                      type={showFormPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      placeholder="••••••••"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFormPassword((prev) => !prev)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-slate-800"
                      aria-label={showFormPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    >
                      {showFormPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingUser ? 'บันทึกการแก้ไข' : 'บันทึกผู้ใช้งาน'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
