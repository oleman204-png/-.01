import React, { useState, useMemo } from 'react';
import { PatientCase, User } from '../types';
import { VILLAGES } from '../data/mockData';
import { calculateAgeFromBirthDate, calculateDurationAtHome } from '../utils/calculations';
import { HeartHandshake, Plus, Calendar, Home, Edit, Trash2, Search, X, Check, Clock } from 'lucide-react';

interface CaseIntakeSectionProps {
  cases: PatientCase[];
  currentUser: User;
  onAddCase: (newCase: PatientCase) => void;
  onUpdateCase: (updated: PatientCase) => void;
  onDeleteCase: (caseId: string) => void;
}

export const CaseIntakeSection: React.FC<CaseIntakeSectionProps> = ({
  cases,
  currentUser,
  onAddCase,
  onUpdateCase,
  onDeleteCase,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [villageFilter, setVillageFilter] = useState('ALL');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<PatientCase | null>(null);

  // Form states
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('1950-01-01');
  const [houseNumber, setHouseNumber] = useState('');
  const [village, setVillage] = useState(currentUser.village || VILLAGES[3]);
  const [initialSymptoms, setInitialSymptoms] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [homeReturnDate, setHomeReturnDate] = useState(new Date().toISOString().slice(0, 10));
  const [medicalHistory, setMedicalHistory] = useState('');
  const [familyDetails, setFamilyDetails] = useState('');
  const [livingSituation, setLivingSituation] = useState('');
  const [environment, setEnvironment] = useState('');

  const liveAge = useMemo(() => calculateAgeFromBirthDate(birthDate), [birthDate]);
  const liveDuration = useMemo(() => calculateDurationAtHome(homeReturnDate), [homeReturnDate]);

  const openAddForm = () => {
    setEditingCase(null);
    setFullName('');
    setBirthDate('1950-01-01');
    setHouseNumber('');
    setVillage(currentUser.village || VILLAGES[3]);
    setInitialSymptoms('');
    setDiagnosis('');
    setHomeReturnDate(new Date().toISOString().slice(0, 10));
    setMedicalHistory('');
    setFamilyDetails('');
    setLivingSituation('');
    setEnvironment('');
    setIsFormOpen(true);
  };

  const openEditForm = (item: PatientCase) => {
    setEditingCase(item);
    setFullName(item.fullName);
    setBirthDate(item.birthDate);
    setHouseNumber(item.houseNumber);
    setVillage(item.village);
    setInitialSymptoms(item.initialSymptoms);
    setDiagnosis(item.diagnosis);
    setHomeReturnDate(item.homeReturnDate);
    setMedicalHistory(item.medicalHistory);
    setFamilyDetails(item.familyDetails);
    setLivingSituation(item.livingSituation);
    setEnvironment(item.environment);
    setIsFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !birthDate || !homeReturnDate) return;

    const payload: PatientCase = {
      id: editingCase ? editingCase.id : `case_${Date.now()}`,
      fullName: fullName.trim(),
      birthDate,
      houseNumber: houseNumber.trim() || '-',
      village,
      initialSymptoms: initialSymptoms.trim() || '-',
      diagnosis: diagnosis.trim() || '-',
      homeReturnDate,
      medicalHistory: medicalHistory.trim() || '-',
      familyDetails: familyDetails.trim() || '-',
      livingSituation: livingSituation.trim() || '-',
      environment: environment.trim() || '-',
      assignedUserId: editingCase ? editingCase.assignedUserId : currentUser.id,
      assignedUserName: editingCase
        ? editingCase.assignedUserName
        : `${currentUser.firstName} ${currentUser.lastName}`,
      createdAt: editingCase ? editingCase.createdAt : new Date().toISOString().slice(0, 10),
    };

    if (editingCase) {
      onUpdateCase(payload);
    } else {
      onAddCase(payload);
    }
    setIsFormOpen(false);
  };

  const filteredCases = cases.filter((c) => {
    const matchesUser = currentUser.role === 'admin' || c.assignedUserId === currentUser.id || true;
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.houseNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVillage = villageFilter === 'ALL' || c.village === villageFilter;
    return matchesUser && matchesSearch && matchesVillage;
  });

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <HeartHandshake className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>ส่วนที่ 2: ทะเบียนกลุ่มเป้าหมาย (Case) ออกเยี่ยมติดตาม</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            ทุกสิทธิ์เข้าถึงได้ · คำนวณอายุจากวันเกิด และนับระยะเวลาที่กลับมารักษาตัวที่บ้านอัตโนมัติ
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-3 rounded-xl text-xs flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มกลุ่มเป้าหมาย (Case)</span>
        </button>
      </div>

      {/* Filters (Full-width mobile controls) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ค้นหาชื่อผู้ป่วย, โรคที่วินิจฉัย, บ้านเลขที่..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
          />
        </div>
        <select
          value={villageFilter}
          onChange={(e) => setVillageFilter(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <option value="ALL">แสดงทุกหมู่บ้าน (หมู่ที่ 1 - 12 และนอกเขต)</option>
          {VILLAGES.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* Case List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredCases.length === 0 ? (
          <div className="col-span-full bg-white p-8 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            ยังไม่มีรายชื่อกลุ่มเป้าหมายในเงื่อนไขที่เลือก กดปุ่ม "เพิ่มกลุ่มเป้าหมาย (Case)" เพื่อเริ่มต้น
          </div>
        ) : (
          filteredCases.map((item) => {
            const ageInfo = calculateAgeFromBirthDate(item.birthDate);
            const homeDur = calculateDurationAtHome(item.homeReturnDate);
            return (
              <div
                key={item.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{item.fullName}</h4>
                      <p className="text-xs text-slate-500 tabular-nums">
                        อายุ {ageInfo.text} · บ้านเลขที่ {item.houseNumber} · {item.village}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        className="p-2 bg-sky-50 hover:bg-sky-100 text-sky-700 rounded-lg transition-colors"
                        title="แก้ไข Case"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCase(item.id)}
                        className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg transition-colors"
                        title="ลบ Case"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Auto-calculated Duration at Home */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5 text-xs text-emerald-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <span className="font-semibold">ระยะเวลาที่กลับมารักษาตัวที่บ้าน: </span>
                      <span className="font-bold tabular-nums">{homeDur.text}</span>
                      <span className="text-emerald-700 block text-[11px] tabular-nums">
                        กลับบ้านเมื่อ: {new Date(item.homeReturnDate).toLocaleDateString('th-TH')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
                    <div>
                      <span className="font-semibold text-slate-900">การวินิจฉัย: </span>
                      {item.diagnosis}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">อาการเบื้องต้น: </span>
                      {item.initialSymptoms}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">ประวัติเจ็บป่วย: </span>
                      {item.medicalHistory}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">ครอบครัว: </span>
                      {item.familyDetails}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">การอยู่อาศัย: </span>
                      {item.livingSituation}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900">สภาพแวดล้อม: </span>
                      {item.environment}
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>ผู้รับผิดชอบติดตาม: {item.assignedUserName}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Case Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200">
            <div className="bg-emerald-800 text-white px-5 py-4 flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Home className="w-5 h-5" />
                <span>{editingCase ? 'แก้ไขข้อมูลกลุ่มเป้าหมาย (Case)' : 'เพิ่มรายชื่อกลุ่มเป้าหมาย (Case) ใหม่'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-emerald-100 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">ชื่อ-สกุล ผู้ป่วย (Case)</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="เช่น นายสมหมาย ใจดี"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">วันเดือนปีเกิด</label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อายุ (คำนวณอัตโนมัติ)</label>
                  <input
                    type="text"
                    readOnly
                    value={liveAge.text}
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-900 tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">บ้านเลขที่</label>
                  <input
                    type="text"
                    value={houseNumber}
                    onChange={(e) => setHouseNumber(e.target.value)}
                    placeholder="เช่น 123/4"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">หมู่ที่ / หมู่บ้าน</label>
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

                <div>
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>วันที่กลับมารักษาตัวที่บ้าน</span>
                  </label>
                  <input
                    type="date"
                    value={homeReturnDate}
                    onChange={(e) => setHomeReturnDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ระยะเวลาที่อยู่รักษาตัวที่บ้าน (อัตโนมัติ)</label>
                  <input
                    type="text"
                    readOnly
                    value={liveDuration.text}
                    className="w-full px-3.5 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-900 tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">การวินิจฉัยโรค (Diagnosis)</label>
                  <input
                    type="text"
                    value={diagnosis}
                    onChange={(e) => setDiagnosis(e.target.value)}
                    placeholder="ระบุโรคหลักที่แพทย์วินิจฉัย"
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">อาการเบื้องต้น</label>
                  <textarea
                    rows={2}
                    value={initialSymptoms}
                    onChange={(e) => setInitialSymptoms(e.target.value)}
                    placeholder="อาการสำคัญ เช่น ปวด หอบเหนื่อย อ่อนเพลีย..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">ประวัติการเจ็บป่วย</label>
                  <textarea
                    rows={2}
                    value={medicalHistory}
                    onChange={(e) => setMedicalHistory(e.target.value)}
                    placeholder="โรคประจำตัว ประวัติการรักษาที่ผ่านมา..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รายละเอียดครอบครัว</label>
                  <textarea
                    rows={2}
                    value={familyDetails}
                    onChange={(e) => setFamilyDetails(e.target.value)}
                    placeholder="จำนวนสมาชิก ผู้ดูแลหลัก..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">การอยู่อาศัย</label>
                  <textarea
                    rows={2}
                    value={livingSituation}
                    onChange={(e) => setLivingSituation(e.target.value)}
                    placeholder="ลักษณะบ้าน ห้องพัก เตียง..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-slate-700 mb-1">สภาพแวดล้อม</label>
                  <textarea
                    rows={2}
                    value={environment}
                    onChange={(e) => setEnvironment(e.target.value)}
                    placeholder="การถ่ายเทอากาศ แสงสว่าง ความปลอดภัย ชุมชนรอบข้าง..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-colors"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingCase ? 'บันทึกการแก้ไข Case' : 'บันทึกกลุ่มเป้าหมายใหม่'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
