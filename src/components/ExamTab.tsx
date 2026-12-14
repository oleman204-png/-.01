import React, { useState, useRef, useMemo } from 'react';
import { User, ExamResult } from '../types';
import { EXAM_QUESTIONS } from '../data/mockData';
import { ChartJsCanvas } from './ChartJsCanvas';
import { BookOpen, CheckCircle, RefreshCw, Send } from 'lucide-react';

interface ExamTabProps {
  currentUser: User;
  examResults: ExamResult[];
  onSaveExamResult: (result: ExamResult) => void;
}

export const ExamTab: React.FC<ExamTabProps> = ({ currentUser, examResults, onSaveExamResult }) => {
  const [selectedModule, setSelectedModule] = useState<1 | 2 | 3>(1);
  const [examAnswers, setExamAnswers] = useState<Record<number, number>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [currentScore, setCurrentScore] = useState<{ score: number; total: number; percentage: number; durationSeconds: number } | null>(null);
  const moduleStartRef = useRef<number>(Date.now());

  const handleSelectOption = (qId: number, optIdx: number) => {
    if (examSubmitted) return;
    setExamAnswers((prev) => ({ ...prev, [qId]: optIdx }));
  };

  const handleSwitchModule = (mod: 1 | 2 | 3) => {
    setSelectedModule(mod);
    setExamAnswers({});
    setExamSubmitted(false);
    setCurrentScore(null);
    moduleStartRef.current = Date.now();
  };

  const handleSubmitExam = () => {
    const moduleQuestions = EXAM_QUESTIONS.filter((q) => q.module === selectedModule);
    let correctCount = 0;
    moduleQuestions.forEach((q) => {
      if (examAnswers[q.id] === q.correctAnswer) {
        correctCount++;
      }
    });

    const elapsedSeconds = Math.max(5, Math.round((Date.now() - moduleStartRef.current) / 1000));
    const percentage = Math.round((correctCount / moduleQuestions.length) * 100);

    const result: ExamResult = {
      id: `ex_${Date.now()}`,
      userId: currentUser.id,
      userCode: currentUser.code,
      userName: `${currentUser.firstName} ${currentUser.lastName}`,
      village: currentUser.village,
      module: selectedModule,
      moduleName: moduleQuestions[0]?.moduleName || '',
      score: correctCount,
      totalQuestions: moduleQuestions.length,
      percentage,
      timestamp: new Date().toLocaleString('th-TH'),
      durationSeconds: elapsedSeconds,
      answers: examAnswers,
    };

    onSaveExamResult(result);
    setCurrentScore({ score: correctCount, total: moduleQuestions.length, percentage, durationSeconds: elapsedSeconds });
    setExamSubmitted(true);
  };

  const handleResetExam = () => {
    setExamAnswers({});
    setExamSubmitted(false);
    setCurrentScore(null);
    moduleStartRef.current = Date.now();
  };

  const currentModuleQuestions = EXAM_QUESTIONS.filter((q) => q.module === selectedModule);
  const answeredCount = currentModuleQuestions.filter((q) => examAnswers[q.id] !== undefined).length;

  const systemAvgPercentage = Math.round(
    examResults.length > 0
      ? examResults.reduce((acc, r) => acc + r.percentage, 0) / examResults.length
      : 80
  );

  const comparisonChartData = useMemo(
    () => ({
      labels: ['คะแนนของคุณ (%)', 'ค่าเฉลี่ยรวมทั้งระบบ (%)'],
      datasets: [
        {
          label: 'ผลคะแนนร้อยละ',
          data: [currentScore ? currentScore.percentage : 0, systemAvgPercentage],
          backgroundColor: ['#059669', '#0284c7'],
          borderRadius: 8,
        },
      ],
    }),
    [currentScore, systemAvgPercentage]
  );

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Tab 2: แบบประเมินความรู้การดูแลผู้ป่วยระยะสุดท้ายแบบองค์รวม</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              3 ชุดวิชา ชุดละ 15 ข้อ (รวม 45 ข้อ) · ครอบคลุมด้านร่างกาย จิตใจ สังคม และจิตวิญญาณ
            </p>
          </div>

          {/* Module Selector - full width buttons on mobile */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-slate-100 p-1.5 rounded-xl w-full lg:w-auto">
            <button
              type="button"
              onClick={() => handleSwitchModule(1)}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedModule === 1 ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ชุดที่ 1: ร่างกาย (15 ข้อ)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchModule(2)}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedModule === 2 ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ชุดที่ 2: จิตใจ (15 ข้อ)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchModule(3)}
              className={`w-full px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedModule === 3 ? 'bg-white text-emerald-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ชุดที่ 3: สังคม/จิตวิญญาณ (15 ข้อ)
            </button>
          </div>
        </div>

        {/* Progress indicator */}
        {!examSubmitted && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-slate-700">
              ชุดวิชาที่ {selectedModule}: {currentModuleQuestions[0]?.moduleName}
            </span>
            <span className="font-bold text-emerald-700 tabular-nums">
              ตอบแล้ว {answeredCount} / {currentModuleQuestions.length} ข้อ
            </span>
          </div>
        )}

        {/* Score Summary Banner + Chart.js Comparison */}
        {examSubmitted && currentScore && (
          <div className="p-4 sm:p-6 bg-emerald-50 border border-emerald-200 rounded-2xl grid grid-cols-1 lg:grid-cols-3 gap-5 items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>ผลคะแนนชุดวิชาที่ {selectedModule}</span>
              </div>
              <p className="text-3xl font-extrabold text-emerald-800 tabular-nums">
                {currentScore.score} / {currentScore.total} คะแนน ({currentScore.percentage}%)
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                เวลาที่ใช้ทำข้อสอบ: {currentScore.durationSeconds} วินาที · เฉลี่ยทั้งระบบ: {systemAvgPercentage}%
              </p>
            </div>

            <div className="h-44 bg-white p-3 rounded-xl border border-emerald-100">
              <ChartJsCanvas
                type="bar"
                data={comparisonChartData}
                options={{
                  indexAxis: 'y',
                  scales: {
                    x: { min: 0, max: 100 },
                  },
                  plugins: {
                    legend: { display: false },
                  },
                }}
              />
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleResetExam}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>ทำข้อสอบชุดนี้อีกครั้ง</span>
              </button>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-4">
          {currentModuleQuestions.map((q, qIndex) => {
            const isCorrect = examAnswers[q.id] === q.correctAnswer;
            return (
              <div
                key={q.id}
                className={`p-4 sm:p-5 rounded-2xl border transition-colors ${
                  examSubmitted
                    ? isCorrect
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-rose-50/50 border-rose-200'
                    : 'bg-slate-50/70 border-slate-200'
                }`}
              >
                <p className="font-semibold text-slate-900 text-xs sm:text-sm mb-3 leading-relaxed">
                  ข้อที่ {qIndex + 1}. {q.question}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = examAnswers[q.id] === optIdx;
                    const isRightOpt = q.correctAnswer === optIdx;
                    let btnStyle = 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100';

                    if (examSubmitted) {
                      if (isRightOpt) {
                        btnStyle = 'bg-emerald-600 text-white font-semibold border-emerald-600';
                      } else if (isSelected && !isRightOpt) {
                        btnStyle = 'bg-rose-600 text-white font-semibold border-rose-600';
                      } else {
                        btnStyle = 'bg-white text-slate-400 border-slate-200';
                      }
                    } else if (isSelected) {
                      btnStyle = 'bg-emerald-50 text-emerald-900 border-emerald-600 ring-1 ring-emerald-600 font-semibold';
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={examSubmitted}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`w-full p-3 rounded-xl border text-left text-xs transition-colors flex items-start gap-2.5 ${btnStyle}`}
                      >
                        <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center shrink-0 text-[10px] font-bold">
                          {['ก', 'ข', 'ค', 'ง'][optIdx]}
                        </span>
                        <span className="leading-relaxed">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {examSubmitted && (
                  <div className="mt-3 p-3.5 bg-white rounded-xl border border-slate-200 text-xs">
                    <p className="font-bold text-emerald-800 flex items-center gap-1.5 mb-1">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        เฉลยข้อที่ถูกต้อง: {['ก', 'ข', 'ค', 'ง'][q.correctAnswer]} · เหตุผลทางวิชาการ:
                      </span>
                    </p>
                    <p className="text-slate-700 leading-relaxed">{q.rationale}</p>
                  </div>
                )}
              </div>
            );
          })}

          {!examSubmitted && (
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSubmitExam}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-md transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>ส่งคำตอบ (Submit) ชุดวิชาที่ {selectedModule}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
