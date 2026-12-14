import { WhoqolDomainScores } from '../types';

export function calculateAgeFromBirthDate(birthDateStr: string): {
  years: number;
  months: number;
  text: string;
} {
  if (!birthDateStr) return { years: 0, months: 0, text: '-' };
  const birth = new Date(birthDateStr);
  if (isNaN(birth.getTime())) return { years: 0, months: 0, text: '-' };

  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();

  if (today.getDate() < birth.getDate()) {
    months--;
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  if (years < 0) return { years: 0, months: 0, text: 'ยังไม่ถึงวันเกิด' };
  return {
    years,
    months,
    text: `${years} ปี ${months} เดือน`,
  };
}

export function calculateDurationAtHome(
  homeReturnDateStr: string,
  referenceDateStr?: string
): {
  totalDays: number;
  years: number;
  months: number;
  days: number;
  text: string;
} {
  if (!homeReturnDateStr) {
    return { totalDays: 0, years: 0, months: 0, days: 0, text: 'ยังไม่ระบุวันที่' };
  }
  const start = new Date(homeReturnDateStr);
  if (isNaN(start.getTime())) {
    return { totalDays: 0, years: 0, months: 0, days: 0, text: 'รูปแบบวันที่ไม่ถูกต้อง' };
  }

  const ref = referenceDateStr ? new Date(referenceDateStr) : new Date();
  const effectiveRef = isNaN(ref.getTime()) ? new Date() : ref;
  const startMidnight = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayMidnight = new Date(effectiveRef.getFullYear(), effectiveRef.getMonth(), effectiveRef.getDate());
  const diffMs = todayMidnight.getTime() - startMidnight.getTime();
  const totalDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));

  if (diffMs < 0) {
    return { totalDays: 0, years: 0, months: 0, days: 0, text: 'ยังไม่ถึงกำหนดวันกลับบ้าน' };
  }

  let years = todayMidnight.getFullYear() - startMidnight.getFullYear();
  let months = todayMidnight.getMonth() - startMidnight.getMonth();
  let days = todayMidnight.getDate() - startMidnight.getDate();

  if (days < 0) {
    months--;
    const prevMonth = new Date(todayMidnight.getFullYear(), todayMidnight.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }

  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ปี`);
  if (months > 0) parts.push(`${months} เดือน`);
  parts.push(`${days} วัน`);

  return {
    totalDays,
    years,
    months,
    days,
    text: `${parts.join(' ')} (รวม ${totalDays} วัน)`,
  };
}

// WHOQOL-BREF-THAI Reverse scoring on items 2, 9, 11
const REVERSE_ITEMS = new Set([2, 9, 11]);

export function calculateWhoqolDomains(scores: Record<number, number>): WhoqolDomainScores {
  const getVal = (itemNo: number): number => {
    const raw = scores[itemNo] ?? 3;
    return REVERSE_ITEMS.has(itemNo) ? 6 - raw : raw;
  };

  const physicalItems = [2, 3, 4, 10, 11, 12, 24];
  const psychologicalItems = [5, 6, 7, 8, 9, 23];
  const socialItems = [13, 14, 25];
  const environmentItems = [15, 16, 17, 18, 19, 20, 21, 22];

  const sumItems = (items: number[]) => items.reduce((acc, id) => acc + getVal(id), 0);

  const physical = sumItems(physicalItems);
  const psychological = sumItems(psychologicalItems);
  const social = sumItems(socialItems);
  const environment = sumItems(environmentItems);
  const total = physical + psychological + social + environment + getVal(1) + getVal(26);

  let level: WhoqolDomainScores['level'] = 'ปานกลาง';
  if (total >= 96) {
    level = 'ดี';
  } else if (total <= 60) {
    level = 'ควรดูแลเพิ่มเติม';
  }

  return {
    physical,
    psychological,
    social,
    environment,
    total,
    level,
  };
}

export function getPpsStatusMeta(percentage: number) {
  if (percentage >= 90) {
    return {
      tier: 'optimal',
      label: 'เคลื่อนไหวและทำกิจวัตรได้ปกติสมบูรณ์',
      colorHex: '#16a34a', // Emerald/Green 600
      bgClass: 'bg-emerald-50 border-emerald-200 text-emerald-900',
      badgeText: 'ระดับดีมาก (Normal)',
      pose: 'standing' as const,
    };
  }
  if (percentage >= 80) {
    return {
      tier: 'stable',
      label: 'ทำกิจกรรมได้ปกติ อาจต้องใช้ความพยายามเล็กน้อย',
      colorHex: '#65a30d', // Lime 600
      bgClass: 'bg-lime-50 border-lime-200 text-lime-900',
      badgeText: 'ระดับดี (Stable)',
      pose: 'standing' as const,
    };
  }
  if (percentage >= 60) {
    return {
      tier: 'transitional',
      label: 'เริ่มลดกิจกรรม ต้องการความช่วยเหลือบางส่วน',
      colorHex: '#ca8a04', // Yellow/Amber 600
      bgClass: 'bg-amber-50 border-amber-200 text-amber-900',
      badgeText: 'ระยะติดตาม (Transitional)',
      pose: 'cane' as const,
    };
  }
  if (percentage >= 40) {
    return {
      tier: 'assisted',
      label: 'นั่ง/นอนเป็นส่วนใหญ่ ต้องการผู้ดูแลใกล้ชิด',
      colorHex: '#ea580c', // Orange 600
      bgClass: 'bg-orange-50 border-orange-200 text-orange-900',
      badgeText: 'ดูแลใกล้ชิด (Assisted)',
      pose: 'seated' as const,
    };
  }
  if (percentage >= 10) {
    return {
      tier: 'bedbound',
      label: 'ติดเตียง ต้องการการดูแลประคับประคองเต็มที่',
      colorHex: '#dc2626', // Red 600
      bgClass: 'bg-rose-50 border-rose-200 text-rose-900',
      badgeText: 'ดูแลเต็มที่ (Bedbound)',
      pose: 'bed' as const,
    };
  }
  return {
    tier: 'deceased',
    label: 'ระยะสงบสุดท้าย / เสียชีวิต',
    colorHex: '#991b1b', // Dark Red 800
    bgClass: 'bg-red-50 border-red-200 text-red-900',
    badgeText: 'สิ้นสุดการดูแล (0%)',
    pose: 'peace' as const,
  };
}

export const APPS_SCRIPT_CODE = `// Google Apps Script (Code.gs) สำหรับเชื่อมต่อระบบ "บวร-ใจ" รพ.สต.บ้านต้าย
const SPREADSHEET_ID = "ใส่_SPREADSHEET_ID_ของคุณ";
const BACKUP_FOLDER_ID = "ใส่_GOOGLE_DRIVE_FOLDER_ID_สำหรับสำรองข้อมูล";

function doGet(e) {
  const action = e.parameter.action || "ping";
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  if (action === "ping") {
    return jsonResponse({ status: "Connected", sheets: ss.getSheets().map(s => s.getName()) });
  }
  if (action === "read") {
    const sheet = ss.getSheetByName(e.parameter.sheet || "Users");
    return jsonResponse({ status: "ok", rows: sheet ? sheet.getDataRange().getValues() : [] });
  }
  return jsonResponse({ status: "error", message: "Unknown action" });
}

function doPost(e) {
  const payload = JSON.parse(e.postData.contents);
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  if (payload.action === "initStructure") {
    ensureSheet(ss, "Users", ["รหัส", "ชื่อ", "สกุล", "ตำแหน่ง", "หมู่บ้าน", "ลิงก์รูปโปรไฟล์"]);
    ensureSheet(ss, "Exam_Results", ["รหัสผู้ใช้", "ชื่อผู้ใช้", "หมู่บ้าน", "ชุดวิชา", "คะแนน", "เต็ม", "ร้อยละ", "Timestamp", "Duration"]);
    ensureSheet(ss, "Cases", ["ID", "ชื่อ-สกุล", "วันเกิด", "บ้านเลขที่", "หมู่บ้าน", "วินิจฉัย", "วันกลับบ้าน"]);
    return jsonResponse({ status: "ok", message: "Template Ready" });
  }

  if (payload.action === "appendRow") {
    const sheet = ss.getSheetByName(payload.sheet);
    sheet.appendRow(payload.row);
    return jsonResponse({ status: "ok" });
  }

  if (payload.action === "backup") {
    const today = Utilities.formatDate(new Date(), "GMT+7", "yyyyMMdd");
    const file = DriveApp.getFileById(SPREADSHEET_ID);
    const folder = DriveApp.getFolderById(BACKUP_FOLDER_ID);
    const copy = file.makeCopy("backup_งานSCORE แฟ้มงาน case.55_" + today, folder);
    return jsonResponse({ status: "ok", backupFile: copy.getName(), url: copy.getUrl() });
  }
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}`;
