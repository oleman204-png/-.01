import React, { useState, useMemo } from 'react';
import { User, WhoqolSubmission, PpsRecord, PatientCase } from '../types';
import { WHOQOL_QUESTIONS, PPS_LEVELS, VILLAGES } from '../data/mockData';
import { calculateWhoqolDomains, getPpsStatusMeta, calculateDurationAtHome } from '../utils/calculations';
import { ChartJsCanvas } from './ChartJsCanvas';
import { FileText, Activity, CheckCircle, Send, Calendar, MessageSquarePlus } from 'lucide-react';

interface WhoqolPpsTabProps {
  currentUser: User;
  cases: PatientCase[];
  whoqolSubmissions: WhoqolSubmission[];
  onSaveWhoqol: (sub: WhoqolSubmission) => void;
  ppsRecords: PpsRecord[];
  onSavePps: (rec: PpsRecord) => void;
}

const formatThaiDate = (dateStr: string) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' });
};

export const WhoqolPpsTab: React.FC<WhoqolPpsTabProps> = ({
  currentUser,
  cases,
  whoqolSubmissions,
  onSaveWhoqol,
  ppsRecords,
  onSavePps,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  // WHOQOL States
  const [selectedCaseId, setSelectedCaseId] = useState<string>(cases[0]?.id || '');
  const [whoqolDate, setWhoqolDate] = useState<string>(todayIso);
  const [whoqolObservations, setWhoqolObservations] = useState<string>('');
  const [province, setProvince] = useState('นครพนม');
  const [amphoe, setAmphoe] = useState('โพนสวรรค์');
  const [tambon, setTambon] = useState('โพนจาน');
  const [gender, setGender] = useState('หญิง');
  const [age, setAge] = useState(48);
  const [education, setEducation] = useState('2.ประถมศึกษา');
  const [occupation, setOccupation] = useState('4.เกษตรกร');
  const [otherOccupation, setOtherOccupation] = useState('');
  const [income, setIncome] = useState(50000);
  const [hasSavings, setHasSavings] = useState(true);
  const [familyMembers, setFamilyMembers] = useState(4);
  const [whoqolAnswers, setWhoqolAnswers] = useState<Record<number, number>>({});
  const [latestWhoqol, setLatestWhoqol] = useState<WhoqolSubmission | null>(null);

  // PPS States (default 60% so Transitional status matches latest seed)
  const [ppsCaseId, setPpsCaseId] = useState<string>(cases[0]?.id || '');
  const [patientName, setPatientName] = useState(cases[0]?.fullName || 'นายทองดี แสนคำ');
  const [patientVillage, setPatientVillage] = useState(cases[0]?.village || VILLAGES[1]);
  const [selectedPps, setSelectedPps] = useState(60);
  const [ppsAssessmentDate, setPpsAssessmentDate] = useState<string>(todayIso);
  const [ppsMonth, setPpsMonth] = useState('ธ.ค. 2569');
  const [ppsNotes, setPpsNotes] = useState('เริ่มลดกิจกรรม ต้องการความช่วยเหลือบางส่วน');
  const [ppsObservations, setPpsObservations] = useState('แนะนำญาติจัดเตรียมอุปกรณ์ช่วยพยุงและติดตามประเมินซ้ำทุก 2 สัปดาห์');
  const [ppsSavedMsg, setPpsSavedMsg] = useState('');

  const selectedWhoqolCase = useMemo(
    () => cases.find((c) => c.id === selectedCaseId) || null,
    [cases, selectedCaseId]
  );

  // Auto-calculated days lived at home up to the selected WHOQOL assessment date
  const autoHomeDuration = useMemo(() => {
    if (!selectedWhoqolCase) return null;
    return calculateDurationAtHome(selectedWhoqolCase.homeReturnDate, whoqolDate);
  }, [selectedWhoqolCase, whoqolDate]);

  const selectedPpsCase = useMemo(
    () => cases.find((c) => c.id === ppsCaseId) || null,
    [cases, ppsCaseId]
  );

  const ppsHomeDuration = useMemo(() => {
    if (!selectedPpsCase) return null;
    return calculateDurationAtHome(selectedPpsCase.homeReturnDate, ppsAssessmentDate);
  }, [selectedPpsCase, ppsAssessmentDate]);

  const handleSelectPpsCase = (id: string) => {
    setPpsCaseId(id);
    const found = cases.find((c) => c.id === id);
    if (found) {
      setPatientName(found.fullName);
      setPatientVillage(found.village);
    }
  };

  const handleSubmitWhoqol = (e: React.FormEvent) => {
    e.preventDefault();
    const domainScores = calculateWhoqolDomains(whoqolAnswers);
    const finalOccupation =
      occupation === '8.อื่นๆ' && otherOccupation.trim()
        ? `8.อื่นๆ (${otherOccupation.trim()})`
        : occupation;

    const sub: WhoqolSubmission = {
      id: `wq_${Date.now()}`,
      userId: currentUser.id,
      userName: `${currentUser.firstName} ${currentUser.lastName}`,
      caseId: selectedWhoqolCase?.id,
      caseName: selectedWhoqolCase?.fullName,
      assessmentDate: whoqolDate,
      assessmentPeriod: formatThaiDate(whoqolDate),
      homeDurationText: autoHomeDuration?.text,
      observations: whoqolObservations.trim(),
      village: currentUser.village,
      province,
      amphoe,
      tambon,
      gender,
      age,
      education,
      occupation: finalOccupation,
      income,
      hasSavings,
      familyMembers,
      scores: whoqolAnswers,
      totalScore: domainScores.total,
      domainScores,
      timestamp: new Date().toLocaleString('th-TH'),
    };
    onSaveWhoqol(sub);
    setLatestWhoqol(sub);
  };

  const handleSavePpsRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const derivedMonth = new Date(ppsAssessmentDate).toLocaleDateString('th-TH', {
      month: 'short',
      year: 'numeric',
    });
    const rec: PpsRecord = {
      id: `pps_${Date.now()}`,
      userId: currentUser.id,
      caseId: ppsCaseId || undefined,
      patientName,
      village: patientVillage,
      ppsPercentage: selectedPps,
      assessmentDate: ppsAssessmentDate,
      month: ppsMonth.trim() || derivedMonth,
      notes: ppsNotes.trim(),
      observations: ppsObservations.trim(),
    };
    onSavePps(rec);
    setPpsSavedMsg(
      `บันทึกคะแนน PPS ${selectedPps}% (${patientName}) วันที่ ${formatThaiDate(ppsAssessmentDate)} สำเร็จแล้ว`
    );
    setTimeout(() => setPpsSavedMsg(''), 4500);
  };

  const ppsMeta = useMemo(() => getPpsStatusMeta(selectedPps), [selectedPps]);
  const latestCaregiverWhoqol = latestWhoqol || whoqolSubmissions[0] || null;

  // Dynamic fill height (bottom-up) for Visual Body Status SVG (0% -> 100%)
  const bodyClipY = useMemo(() => {
    // SVG body spans y=20 to y=160 (total height 140)
    const clamped = Math.max(0, Math.min(100, selectedPps));
    return 160 - (140 * clamped) / 100;
  }, [selectedPps]);

  const casePpsHistory = useMemo(() => {
    const filtered = ppsRecords.filter((r) => (ppsCaseId ? r.caseId === ppsCaseId : true));
    const list = filtered.length > 0 ? filtered : ppsRecords;
    return {
      labels: list.map((r) => `${r.month} (${formatThaiDate(r.assessmentDate)})`),
      datasets: [
        {
          label: 'ระดับ PPS (%) รายเดือน',
          data: list.map((r) => r.ppsPercentage),
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.15)',
          fill: true,
          tension: 0.3,
          pointRadius: 5,
        },
      ],
    };
  }, [ppsRecords, ppsCaseId]);

  const whoqolTrendData = useMemo(() => {
    const list = whoqolSubmissions.slice(0, 6).reverse();
    return {
      labels: list.map((w) => formatThaiDate(w.assessmentDate) || w.assessmentPeriod),
      datasets: [
        {
          label: 'คะแนนคุณภาพชีวิต WHOQOL รวม (26-130)',
          data: list.map((w) => w.totalScore),
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2, 132, 199, 0.15)',
          fill: true,
          tension: 0.3,
          pointRadius: 5,
        },
      ],
    };
  }, [whoqolSubmissions]);

  return (
    <div className="space-y-6">
      
      {/* SECTION 1: WHOQOL-BREF-THAI */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-5">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>Tab 3: แบบวัดคุณภาพชีวิต WHOQOL – BREF – THAI (26 ข้อ)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            การวิจัย: การพัฒนารูปแบบการดูแลผู้ป่วยระยะสุดท้ายแบบองค์รวมด้วยระบบดิจิทัลสุขภาพผ่านกลไก "บวร-รพ.สต." ในตำบลโพนจาน อำเภอโพนสวรรค์ จังหวัดนครพนม
          </p>
        </div>

        {latestWhoqol ? (
          <div className="p-5 sm:p-6 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-7 h-7 text-emerald-600 shrink-0" />
                <div>
                  <h4 className="text-base font-bold text-emerald-900">
                    ผลการประเมินคุณภาพชีวิต: ระดับ "{latestWhoqol.domainScores.level}"
                  </h4>
                  <p className="text-xs text-emerald-800 tabular-nums">
                    วันที่ประเมิน: {formatThaiDate(latestWhoqol.assessmentDate)} · คะแนนรวม {latestWhoqol.totalScore} / 130 คะแนน
                  </p>
                  {latestWhoqol.homeDurationText && (
                    <p className="text-xs text-emerald-700 tabular-nums">
                      ระยะเวลาที่มาอาศัยที่บ้าน: {latestWhoqol.homeDurationText}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLatestWhoqol(null)}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold"
              >
                ประเมินรอบใหม่
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100">
                <p className="text-slate-500">ด้านร่างกาย (7-35)</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums">{latestWhoqol.domainScores.physical}</p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100">
                <p className="text-slate-500">ด้านจิตใจ (6-30)</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums">{latestWhoqol.domainScores.psychological}</p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100">
                <p className="text-slate-500">ด้านสังคม (3-15)</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums">{latestWhoqol.domainScores.social}</p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100">
                <p className="text-slate-500">ด้านสิ่งแวดล้อม (8-40)</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums">{latestWhoqol.domainScores.environment}</p>
              </div>
            </div>

            {latestWhoqol.observations && (
              <div className="bg-white p-3.5 rounded-xl border border-emerald-100 text-xs text-slate-700">
                <span className="font-bold text-slate-900">จุดสังเกต / คำแนะนำเพิ่มเติม: </span>
                {latestWhoqol.observations}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmitWhoqol} className="space-y-6">
            {/* Part 1: General Info */}
            <div className="bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4 text-xs">
              <h4 className="font-bold text-slate-900 text-sm border-b border-slate-200 pb-2">
                ส่วนที่ 1: ข้อมูลทั่วไปผู้ดูแล / ผู้รับการประเมิน
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ผู้ป่วย/Case ที่ดูแล (เชื่อมโยงรายบุคคล)</label>
                  <select
                    value={selectedCaseId}
                    onChange={(e) => setSelectedCaseId(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                  >
                    <option value="">-- ประเมินผู้ดูแลตนเองทั่วไป --</option>
                    {cases.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.fullName} ({c.village})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>ระบุวันที่ประเมิน (รอบ 1-2 สัปดาห์)</span>
                  </label>
                  <input
                    type="date"
                    value={whoqolDate}
                    onChange={(e) => setWhoqolDate(e.target.value)}
                    required
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    นับวันที่มาอาศัยที่บ้าน (คำนวณอัตโนมัติ)
                  </label>
                  <input
                    type="text"
                    readOnly
                    value={
                      autoHomeDuration
                        ? autoHomeDuration.text
                        : 'เลือกผู้ป่วย (Case) เพื่อนับวันอัตโนมัติ'
                    }
                    className="w-full p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl font-bold text-emerald-900 tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">จังหวัด</label>
                  <input type="text" value={province} onChange={(e) => setProvince(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อำเภอ</label>
                  <input type="text" value={amphoe} onChange={(e) => setAmphoe(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ตำบล</label>
                  <input type="text" value={tambon} onChange={(e) => setTambon(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เพศ</label>
                  <select value={gender} onChange={(e) => setGender(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl">
                    <option value="ชาย">ชาย</option>
                    <option value="หญิง">หญิง</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อายุ (ปี)</label>
                  <input type="number" min={1} max={120} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">การศึกษา (6 ระดับ)</label>
                  <select value={education} onChange={(e) => setEducation(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl">
                    <option value="1.ไม่ได้เรียน">1. ไม่ได้เรียน</option>
                    <option value="2.ประถมศึกษา">2. ประถมศึกษา</option>
                    <option value="3.มัธยมต้น">3. มัธยมต้น</option>
                    <option value="4.มัธยมปลาย/ปวช.">4. มัธยมปลาย/ปวช.</option>
                    <option value="5.อนุปริญญา/ปวส.">5. อนุปริญญา/ปวส.</option>
                    <option value="6.ปริญญาตรีหรือสูงกว่า">6. ปริญญาตรีหรือสูงกว่า</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">อาชีพ (8 ระดับ)</label>
                  <select value={occupation} onChange={(e) => setOccupation(e.target.value)} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl">
                    <option value="1.ราชการ/รัฐวิสาหกิจ">1. ราชการ/รัฐวิสาหกิจ</option>
                    <option value="2.พนักงานเอกชน">2. พนักงานเอกชน</option>
                    <option value="3.ธุรกิจส่วนตัว">3. ธุรกิจส่วนตัว</option>
                    <option value="4.เกษตรกร">4. เกษตรกร</option>
                    <option value="5.รับจ้างทั่วไป">5. รับจ้างทั่วไป</option>
                    <option value="6.นักเรียน/นักศึกษา">6. นักเรียน/นักศึกษา</option>
                    <option value="7.ว่างงาน">7. ว่างงาน</option>
                    <option value="8.อื่นๆ">8. อื่นๆ โปรดระบุ</option>
                  </select>
                </div>
              </div>

              {occupation === '8.อื่นๆ' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">ระบุอาชีพอื่นๆ</label>
                  <input
                    type="text"
                    value={otherOccupation}
                    onChange={(e) => setOtherOccupation(e.target.value)}
                    placeholder="โปรดระบุอาชีพ..."
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">รายได้ (บาท/ปี)</label>
                  <input type="number" min={0} value={income} onChange={(e) => setIncome(Number(e.target.value))} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">เงินออม</label>
                  <select value={hasSavings ? '1' : '2'} onChange={(e) => setHasSavings(e.target.value === '1')} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl">
                    <option value="1">1. มี</option>
                    <option value="2">2. ไม่มี</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">จำนวนสมาชิกในครอบครัว (คน)</label>
                  <input type="number" min={1} value={familyMembers} onChange={(e) => setFamilyMembers(Number(e.target.value))} className="w-full p-2.5 bg-white border border-slate-200 rounded-xl" />
                </div>
              </div>

              {/* Observation & Recommendation Field */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-emerald-600" />
                  <span>จุดสังเกต / คำแนะนำเพิ่มเติม (เติมข้อความได้)</span>
                </label>
                <textarea
                  rows={2}
                  value={whoqolObservations}
                  onChange={(e) => setWhoqolObservations(e.target.value)}
                  placeholder="บันทึกจุดสังเกตอาการ ความต้องการช่วยเหลือ หรือคำแนะนำเพิ่มเติมสำหรับผู้ดูแลและผู้ป่วย..."
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                />
              </div>
            </div>

            {/* Part 2: 26 WHOQOL Questions */}
            <div className="space-y-3">
              <div className="bg-emerald-800 text-white p-4 rounded-xl">
                <h4 className="font-bold text-sm mb-1">ส่วนที่ 2: แบบวัดคุณภาพชีวิต 26 ข้อ (ในช่วง 2 สัปดาห์ที่ผ่านมา)</h4>
                <p className="text-[11px] text-emerald-100">
                  1 = ไม่เลย · 2 = เล็กน้อย · 3 = ปานกลาง · 4 = มาก · 5 = มากที่สุด (คำนวณคะแนนกลับด้านอัตโนมัติในข้อ 2, 9, 11)
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b text-slate-700">
                      <th className="p-3 text-left min-w-[240px]">ข้อคำถาม (ในช่วง 2 สัปดาห์ที่ผ่านมา)</th>
                      <th className="p-2.5 text-center w-16">1<br />ไม่เลย</th>
                      <th className="p-2.5 text-center w-16">2<br />เล็กน้อย</th>
                      <th className="p-2.5 text-center w-16">3<br />ปานกลาง</th>
                      <th className="p-2.5 text-center w-16">4<br />มาก</th>
                      <th className="p-2.5 text-center w-16">5<br />มากที่สุด</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {WHOQOL_QUESTIONS.map((qText, idx) => {
                      const qNo = idx + 1;
                      return (
                        <tr key={qNo} className="hover:bg-slate-50">
                          <td className="p-3 font-medium text-slate-800">{qNo}. {qText}</td>
                          {[1, 2, 3, 4, 5].map((val) => (
                            <td key={val} className="p-2.5 text-center">
                              <input
                                type="radio"
                                name={`whoqol_${qNo}`}
                                checked={whoqolAnswers[qNo] === val}
                                onChange={() => setWhoqolAnswers((prev) => ({ ...prev, [qNo]: val }))}
                                required
                                className="w-4 h-4 accent-emerald-600 cursor-pointer"
                              />
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>บันทึกและประมวลผลคะแนน WHOQOL-BREF-THAI</span>
              </button>
            </div>
          </form>
        )}

        {/* Individual WHOQOL Chart */}
        {whoqolSubmissions.length > 0 && (
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
            <h4 className="text-xs font-bold text-slate-800">
              กราฟแนวโน้มคะแนนคุณภาพชีวิตผู้ดูแลรายบุคคล (ประเมินทุก 1-2 สัปดาห์)
            </h4>
            <div className="h-52 bg-white p-3 rounded-xl border border-slate-200">
              <ChartJsCanvas
                type="line"
                data={whoqolTrendData}
                options={{ scales: { y: { min: 26, max: 130 } } }}
              />
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: PPS & VISUAL BODY STATUS CARTOON (GREEN TO RED GRADIENT) */}
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>ประเมินระดับความสามารถผู้ป่วย (PPS 0%-100%) & ภาพการ์ตูนร่างกายมนุษย์จำลอง</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            ภาพการ์ตูนร่างกายจำลองปรับสีและระดับพลังจากสีเขียว (100%) ลดหลั่นลงไปหาสีแดง (0%) ตามคะแนน PPS พร้อมระบุวันที่ประเมินและคำแนะนำเพิ่มเติม
          </p>
        </div>

        {ppsSavedMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{ppsSavedMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left: Visual Body Status Cartoon + Date + Status + WHOQOL Latest */}
          <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${ppsMeta.bgClass}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">ภาพการ์ตูนร่างกายจำลอง (Visual Body Status)</span>
              <span
                className="text-sm font-extrabold tabular-nums px-2.5 py-0.5 rounded-lg text-white"
                style={{ backgroundColor: ppsMeta.colorHex }}
              >
                PPS {selectedPps}%
              </span>
            </div>

            {/* Dynamic Cartoon Body SVG: Green -> Yellow -> Orange -> Red */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col items-center justify-center space-y-3">
              <svg viewBox="0 0 220 180" className="w-48 h-44" aria-label={`ภาพจำลองระดับ PPS ${selectedPps}%`}>
                <defs>
                  {/* Clip rect rising from bottom up to bodyClipY based on PPS% */}
                  <clipPath id="ppsBodyLevelClip">
                    <rect x="0" y={bodyClipY} width="220" height={180 - bodyClipY} />
                  </clipPath>
                </defs>

                {/* Background muted silhouette */}
                <g opacity="0.2">
                  <circle cx="110" cy="36" r="18" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="2" />
                  <rect x="90" y="58" width="40" height="52" rx="12" fill="#cbd5e1" />
                  <path d="M90 66 L68 96" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
                  <path d="M130 66 L152 96" stroke="#cbd5e1" strokeWidth="10" strokeLinecap="round" />
                  <path d="M99 110 L95 160" stroke="#cbd5e1" strokeWidth="11" strokeLinecap="round" />
                  <path d="M121 110 L125 160" stroke="#cbd5e1" strokeWidth="11" strokeLinecap="round" />
                </g>

                {/* Active colored pose clipped or colored by PPS percentage (Green -> Red) */}
                {ppsMeta.pose === 'standing' && (
                  <g clipPath="url(#ppsBodyLevelClip)">
                    <circle cx="110" cy="36" r="18" fill={ppsMeta.colorHex} opacity="0.25" stroke={ppsMeta.colorHex} strokeWidth="3" />
                    <circle cx="104" cy="34" r="2" fill="#0f172a" />
                    <circle cx="116" cy="34" r="2" fill="#0f172a" />
                    <path d="M104 42 Q110 47 116 42" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                    <rect x="90" y="58" width="40" height="52" rx="12" fill={ppsMeta.colorHex} />
                    <path d="M90 66 L68 96" stroke={ppsMeta.colorHex} strokeWidth="10" strokeLinecap="round" />
                    <path d="M130 66 L152 96" stroke={ppsMeta.colorHex} strokeWidth="10" strokeLinecap="round" />
                    <path d="M99 110 L95 160" stroke={ppsMeta.colorHex} strokeWidth="11" strokeLinecap="round" />
                    <path d="M121 110 L125 160" stroke={ppsMeta.colorHex} strokeWidth="11" strokeLinecap="round" />
                  </g>
                )}

                {ppsMeta.pose === 'cane' && (
                  <g>
                    <g clipPath="url(#ppsBodyLevelClip)">
                      <circle cx="105" cy="38" r="17" fill={ppsMeta.colorHex} opacity="0.25" stroke={ppsMeta.colorHex} strokeWidth="3" />
                      <circle cx="100" cy="36" r="2" fill="#0f172a" />
                      <circle cx="110" cy="36" r="2" fill="#0f172a" />
                      <path d="M100 44 L110 44" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
                      <rect x="88" y="59" width="34" height="50" rx="12" fill={ppsMeta.colorHex} />
                      <path d="M88 68 L70 96" stroke={ppsMeta.colorHex} strokeWidth="9" strokeLinecap="round" />
                      <path d="M122 68 L142 94" stroke={ppsMeta.colorHex} strokeWidth="9" strokeLinecap="round" />
                      <path d="M97 109 L94 158" stroke={ppsMeta.colorHex} strokeWidth="10" strokeLinecap="round" />
                      <path d="M113 109 L118 158" stroke={ppsMeta.colorHex} strokeWidth="10" strokeLinecap="round" />
                    </g>
                    {/* Walking Cane */}
                    <path d="M144 92 L144 158 M144 92 Q152 86 154 94" fill="none" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
                  </g>
                )}

                {ppsMeta.pose === 'seated' && (
                  <g>
                    <path d="M72 78 L72 126 L124 126 M78 126 L78 160 M118 126 L118 160" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
                    <g clipPath="url(#ppsBodyLevelClip)">
                      <circle cx="96" cy="46" r="16" fill={ppsMeta.colorHex} opacity="0.25" stroke={ppsMeta.colorHex} strokeWidth="3" />
                      <rect x="82" y="64" width="28" height="46" rx="10" fill={ppsMeta.colorHex} />
                      <path d="M106 104 L140 108 L144 152" fill="none" stroke={ppsMeta.colorHex} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M96 74 L122 92" stroke={ppsMeta.colorHex} strokeWidth="8" strokeLinecap="round" />
                    </g>
                  </g>
                )}

                {ppsMeta.pose === 'bed' && (
                  <g>
                    <rect x="24" y="114" width="172" height="14" rx="4" fill="#94a3b8" />
                    <path d="M30 92 L30 148 M190 104 L190 148" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
                    <rect x="36" y="96" width="28" height="16" rx="6" fill="#e2e8f0" />
                    <circle cx="52" cy="84" r="14" fill={ppsMeta.colorHex} opacity="0.25" stroke={ppsMeta.colorHex} strokeWidth="3" />
                    <rect x="70" y="90" width="102" height="24" rx="10" fill={ppsMeta.colorHex} />
                    <path d="M110 52 C104 42, 92 48, 98 58 L110 68 L122 58 C128 48, 116 42, 110 52 Z" fill={ppsMeta.colorHex} />
                  </g>
                )}

                {ppsMeta.pose === 'peace' && (
                  <g>
                    <rect x="26" y="114" width="168" height="14" rx="4" fill="#cbd5e1" />
                    <circle cx="62" cy="96" r="13" fill="#fee2e2" stroke={ppsMeta.colorHex} strokeWidth="2.5" />
                    <rect x="80" y="96" width="96" height="18" rx="9" fill={ppsMeta.colorHex} />
                    <ellipse cx="110" cy="52" rx="18" ry="6" fill="none" stroke={ppsMeta.colorHex} strokeWidth="2.5" />
                  </g>
                )}
              </svg>

              {/* Green -> Red Spectrum Scale Bar */}
              <div className="w-full space-y-1">
                <div className="relative h-3 w-full rounded-full overflow-hidden bg-gradient-to-r from-red-600 via-amber-400 to-emerald-600">
                  <div
                    className="absolute top-0 bottom-0 w-1.5 bg-slate-900 border border-white"
                    style={{ left: `calc(${selectedPps}% - 3px)` }}
                    title={`ระดับ PPS ${selectedPps}%`}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-semibold text-slate-500 tabular-nums">
                  <span className="text-red-700">0% (สีแดง)</span>
                  <span className="text-amber-700">50% (ส้ม/เหลือง)</span>
                  <span className="text-emerald-700">100% (สีเขียว)</span>
                </div>
              </div>

              {/* Status & Date Readout inside Card */}
              <div className="w-full pt-2 border-t border-slate-100 text-center space-y-1">
                <p className="text-sm font-bold text-slate-900">{ppsMeta.badgeText}</p>
                <p className="text-xs text-slate-700">{ppsMeta.label}</p>
                <p className="text-xs font-semibold text-slate-600 tabular-nums">
                  วันที่ได้ทำประเมิน: {formatThaiDate(ppsAssessmentDate)}
                </p>
                {ppsHomeDuration && (
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    อยู่รักษาตัวที่บ้านมาแล้ว: {ppsHomeDuration.text}
                  </p>
                )}
                {latestCaregiverWhoqol && (
                  <div className="mt-2 pt-2 border-t border-slate-100 text-xs text-slate-700 tabular-nums">
                    <span className="font-semibold text-slate-900">
                      WHOQOL ผู้ดูแลล่าสุด: {latestCaregiverWhoqol.totalScore} คะแนน ({latestCaregiverWhoqol.domainScores.level})
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      ประเมินล่าสุดวันที่ {formatThaiDate(latestCaregiverWhoqol.assessmentDate)}
                    </span>
                  </div>
                )}
                {ppsObservations.trim() && (
                  <div className="mt-2 p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-left text-[11px] text-slate-700">
                    <span className="font-bold text-slate-900">จุดสังเกต / แนะนำเพิ่มเติม: </span>
                    {ppsObservations}
                  </div>
                )}
              </div>
            </div>

            {/* PPS Form */}
            <form onSubmit={handleSavePpsRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">เลือกกลุ่มเป้าหมาย (Case)</label>
                <select
                  value={ppsCaseId}
                  onChange={(e) => handleSelectPpsCase(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                >
                  {cases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.village})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">วันที่ได้ทำประเมิน</label>
                  <input
                    type="date"
                    value={ppsAssessmentDate}
                    onChange={(e) => setPpsAssessmentDate(e.target.value)}
                    required
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">เดือนที่ประเมิน</label>
                  <input
                    type="text"
                    value={ppsMonth}
                    onChange={(e) => setPpsMonth(e.target.value)}
                    required
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">ระดับ PPS (100% สีเขียว → 0% สีแดง)</label>
                <select
                  value={selectedPps}
                  onChange={(e) => setSelectedPps(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-900"
                >
                  {PPS_LEVELS.map((p) => (
                    <option key={p.percentage} value={p.percentage}>
                      {p.percentage}% · {p.ambulation} ({p.conscious})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">บันทึกอาการรายเดือน</label>
                <textarea
                  rows={2}
                  value={ppsNotes}
                  onChange={(e) => setPpsNotes(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1 flex items-center gap-1.5">
                  <MessageSquarePlus className="w-3.5 h-3.5 text-emerald-700" />
                  <span>จุดสังเกต / แนะนำเพิ่มเติม (เติมข้อความได้)</span>
                </label>
                <textarea
                  rows={2}
                  value={ppsObservations}
                  onChange={(e) => setPpsObservations(e.target.value)}
                  placeholder="ระบุจุดสังเกตและคำแนะนำเพิ่มเติมสำหรับผู้ดูแล..."
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-sm transition-colors"
              >
                บันทึกระดับ PPS รายเดือน
              </button>
            </form>
          </div>

          {/* Right: Longitudinal Monthly Chart + PPS Table */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
              <h4 className="text-xs font-bold text-slate-800">
                กราฟติดตามระดับคะแนน PPS ต่อเนื่องรายเดือน ({patientName})
              </h4>
              <div className="h-56 bg-white p-3 rounded-xl border border-slate-200">
                <ChartJsCanvas
                  type="line"
                  data={casePpsHistory}
                  options={{ scales: { y: { min: 0, max: 100 } } }}
                />
              </div>
            </div>

            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 border-b">
                    <th className="p-2.5 text-center">PPS</th>
                    <th className="p-2.5 text-left">การเคลื่อนไหว</th>
                    <th className="p-2.5 text-left">กิจกรรม & อาการโรค</th>
                    <th className="p-2.5 text-left">การดูแลตนเอง</th>
                    <th className="p-2.5 text-left">การรับประทาน</th>
                    <th className="p-2.5 text-left">ระดับความรู้สึกตัว</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PPS_LEVELS.map((p) => {
                    const rowMeta = getPpsStatusMeta(p.percentage);
                    return (
                      <tr
                        key={p.percentage}
                        onClick={() => setSelectedPps(p.percentage)}
                        className={`cursor-pointer transition-colors ${
                          selectedPps === p.percentage ? 'bg-slate-100 font-semibold text-slate-950' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="p-2.5 text-center font-bold tabular-nums" style={{ color: rowMeta.colorHex }}>
                          {p.percentage}%
                        </td>
                        <td className="p-2.5">{p.ambulation}</td>
                        <td className="p-2.5">{p.activity}</td>
                        <td className="p-2.5">{p.selfCare}</td>
                        <td className="p-2.5">{p.intake}</td>
                        <td className="p-2.5">{p.conscious}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
