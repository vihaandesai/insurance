'use client';

import Tesseract from 'tesseract.js';
import { ExtractedData } from './store';

// ===== GENTLE IMAGE PREPROCESSING =====
// Upscale + grayscale + mild contrast, with optional rotation.
// NO binarization — Otsu destroys real photos.
async function preprocessImage(dataUrl: string, rotation: 0 | 90 | 180 | 270 = 0): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Upscale to at least 2000px wide for better OCR accuracy
      const scale = Math.max(1, 2000 / Math.max(img.width, 1));
      let w = Math.round(img.width * scale);
      let h = Math.round(img.height * scale);

      // For 90/270 rotation, swap dimensions
      if (rotation === 90 || rotation === 270) {
        [w, h] = [h, w]; // swap
      }

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) { resolve(dataUrl); return; }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (rotation === 0) {
        ctx.drawImage(img, 0, 0, w, h);
      } else {
        // Rotate around center
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        const drawW = (rotation === 90 || rotation === 270) ? h : w;
        const drawH = (rotation === 90 || rotation === 270) ? w : h;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }

      const imageData = ctx.getImageData(0, 0, w, h);
      const data = imageData.data;

      // Grayscale
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        data[i] = data[i + 1] = data[i + 2] = gray;
      }

      // Mild contrast enhancement (not full binarization)
      let min = 255, max = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] < min) min = data[i];
        if (data[i] > max) max = data[i];
      }
      const range = max - min || 1;
      for (let i = 0; i < data.length; i += 4) {
        const val = ((data[i] - min) / range) * 215 + 20;
        data[i] = data[i + 1] = data[i + 2] = Math.max(0, Math.min(255, val));
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

// ===== OCR ENGINE =====
// Try all 4 rotations (0°, 90°, 180°, 270°) and return the one with the most text.
// This handles images that are sideways, upside down, or vertical.
async function runOCROnImage(dataUrl: string): Promise<string> {
  const rotations: (0 | 90 | 180 | 270)[] = [0, 90, 180, 270];
  let bestText = '';
  let bestLen = 0;

  for (const rot of rotations) {
    try {
      const preprocessed = await preprocessImage(dataUrl, rot);
      const result = await Tesseract.recognize(preprocessed, 'eng', {
        logger: () => {},
      });
      const text = result.data.text || '';
      const len = text.trim().length;
      if (len > bestLen) {
        bestLen = len;
        bestText = text;
      }
    } catch {
      // Continue trying other rotations
    }
  }

  // If all rotations produced very little text, try PSM 6 on the best one
  if (bestLen < 20 && bestText) {
    try {
      const preprocessed = await preprocessImage(dataUrl, 0);
      const worker = await Tesseract.createWorker('eng', 1, { logger: () => {} });
      await worker.setParameters({
        tessedit_pageseg_mode: '6' as any, // SINGLE_BLOCK
      });
      const { data } = await worker.recognize(preprocessed);
      await worker.terminate();
      const text6 = data.text || '';
      if (text6.trim().length > bestLen) {
        return text6;
      }
    } catch {
      // ignore
    }
  }

  return bestText;
}

// ===== PARSING =====

const MONTH_NAMES = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
  'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec',
];

const MONTH_MAP: Record<string, string> = {
  jan: 'January', feb: 'February', mar: 'March', apr: 'April',
  may: 'May', jun: 'June', jul: 'July', aug: 'August',
  sep: 'September', oct: 'October', nov: 'November', dec: 'December',
  january: 'January', february: 'February', march: 'March', april: 'April',
  june: 'June', july: 'July', august: 'August', september: 'September',
  october: 'October', november: 'November', december: 'December',
};

const VEHICLE_MAKES = [
  'Toyota', 'Nissan', 'Lexus', 'Mercedes', 'Mercedes-Benz', 'BMW', 'Audi',
  'Honda', 'Mitsubishi', 'Hyundai', 'Kia', 'Ford', 'Chevrolet', 'GMC',
  'Range Rover', 'Land Rover', 'Porsche', 'Mazda', 'Subaru', 'Volkswagen',
  'Volvo', 'Jaguar', 'Bentley', 'Ferrari', 'Lamborghini', 'Maserati',
  'Cadillac', 'Infiniti', 'Acura', 'Suzuki', 'Renault', 'Peugeot',
  'Citroen', 'Skoda', 'Seat', 'Fiat', 'Alfa Romeo', 'Jeep', 'Dodge',
  'Chrysler', 'Tesla', 'Genesis', 'Haval', 'Changan', 'Geely', 'BYD',
  'MG', 'Ssangyong', 'Tata', 'Mahindra', 'Nissan',
];

const VEHICLE_MODELS: Record<string, string[]> = {
  'Toyota': ['Land Cruiser', 'Camry', 'Corolla', 'Hilux', 'Prado', 'RAV4', 'Yaris', 'Fortuner', 'C-HR', 'Highlander', 'Avanza', 'Rush', 'Innova', 'Land Cruiser GR Sport'],
  'Nissan': ['Patrol', 'Sunny', 'Altima', 'X-Trail', 'Sentra', 'Pathfinder', 'Maxima', 'Kicks', 'Patrol Safari', 'GT-R'],
  'Lexus': ['ES', 'IS', 'RX', 'LX', 'GX', 'LS', 'NX', 'UX', 'RC', 'LC'],
  'Mercedes': ['C-Class', 'E-Class', 'S-Class', 'A-Class', 'GLC', 'GLE', 'GLS', 'CLA', 'GLA', 'G-Class', 'AMG GT'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'S-Class', 'A-Class', 'GLC', 'GLE', 'GLS', 'CLA', 'GLA', 'G-Class', 'AMG GT'],
  'BMW': ['3 Series', '5 Series', '7 Series', 'X1', 'X3', 'X5', 'X6', 'X7', 'M3', 'M5', 'X4', 'X2', '1 Series', '2 Series', '4 Series', '8 Series'],
  'Audi': ['A3', 'A4', 'A6', 'A8', 'Q3', 'Q5', 'Q7', 'Q8', 'TT', 'R8', 'e-tron'],
  'Honda': ['Accord', 'Civic', 'CR-V', 'HR-V', 'Pilot', 'City', 'Odyssey'],
  'Mitsubishi': ['Pajero', 'Lancer', 'Outlander', 'ASX', 'L200', 'Attrage', 'Mirage', 'Eclipse Cross', 'Xpander'],
  'Hyundai': ['Sonata', 'Elantra', 'Tucson', 'Santa Fe', 'Accent', 'Creta', 'Palisade', 'i10', 'i20', 'Kona', 'Veloster'],
  'Kia': ['Sportage', 'Sorento', 'Picanto', 'Rio', 'Cerato', 'Optima', 'Telluride', 'Seltos', 'Carens', 'Carnival'],
  'Ford': ['Mustang', 'Explorer', 'Edge', 'Escape', 'EcoSport', 'F-150', 'Expedition', 'Focus', 'Fusion'],
  'Chevrolet': ['Tahoe', 'Suburban', 'Malibu', 'Camaro', 'Spark', 'Sonic', 'Trax', 'Equinox', 'TrailBlazer'],
  'GMC': ['Yukon', 'Sierra', 'Terrain', 'Acadia', 'Canyon'],
  'Land Rover': ['Range Rover', 'Discovery', 'Defender', 'Evoque', 'Velar', 'Sport', 'Vogue'],
  'Range Rover': ['Sport', 'Vogue', 'Velar', 'Evoque', 'Autobiography'],
  'Porsche': ['911', 'Cayenne', 'Macan', 'Panamera', 'Taycan', '718', 'Cayman', 'Boxster'],
  'Mazda': ['3', '6', 'CX-3', 'CX-5', 'CX-9', 'MX-5', 'CX-30', 'CX-50'],
  'Volkswagen': ['Golf', 'Passat', 'Tiguan', 'Touareg', 'Polo', 'Arteon', 'Atlas', 'Teramont'],
  'Lamborghini': ['Urus', 'Huracan', 'Aventador', 'Revuelto'],
  'Bentley': ['Bentayga', 'Continental', 'Flying Spur', 'Mulsanne'],
  'Jeep': ['Wrangler', 'Cherokee', 'Grand Cherokee', 'Compass', 'Renegade', 'Gladiator'],
};

const VEHICLE_COLORS = [
  'White', 'Black', 'Silver', 'Grey', 'Gray', 'Red', 'Blue', 'Green',
  'Yellow', 'Brown', 'Beige', 'Gold', 'Orange', 'Pearl White', 'Metallic',
  'Bronze', 'Maroon', 'Navy', 'Champagne', 'Pearl', 'Carbon',
];

const NATIONALITIES = [
  'United Arab Emirates', 'Emirati', 'Indian', 'Pakistani', 'Bangladeshi',
  'Filipino', 'Egyptian', 'Sri Lankan', 'Sudanese', 'Jordanian', 'Syrian',
  'Saudi', 'Omani', 'Qatari', 'Kuwaiti', 'Bahraini', 'Lebanese', 'Yemeni',
  'British', 'American', 'Canadian', 'Australian', 'South African',
  'Nigerian', 'Kenyan', 'Ethiopian', 'Moroccan', 'Tunisian', 'Algerian',
  'Turkish', 'Iranian', 'Iraqi', 'Palestinian', 'Indonesian', 'Malaysian',
  'Nepalese', 'Chinese', 'Japanese', 'Korean', 'French', 'German', 'Italian',
  'Spanish', 'Russian', 'Ukrainian', 'Polish', 'Dutch', 'Belgian',
  'Swiss', 'Swedish', 'Norwegian', 'Danish', 'Finnish', 'Irish',
];

// ===== HELPERS =====

function cleanText(text: string): string {
  return text
    .replace(/\f/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function toLines(text: string): string[] {
  return cleanText(text)
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);
}

function pad2(n: number): string { return String(n).padStart(2, '0'); }

function normalizeDate(date: string): string {
  if (!date) return '';
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  // "15 March 1988" or "15-Mar-1988"
  const textMatch = date.match(/(\d{1,2})[\s\/\-]+([a-z]+)[\s\/\-]+(\d{4})/i);
  if (textMatch) {
    const day = parseInt(textMatch[1]);
    const monthKey = textMatch[2].toLowerCase().slice(0, 3);
    const monthIdx = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(monthKey);
    const year = textMatch[3];
    if (monthIdx >= 0) return `${pad2(day)}/${pad2(monthIdx + 1)}/${year}`;
    return `${pad2(day)}/${textMatch[2]}/${year}`;
  }
  // "15/03/1988" or "15-03-1988" or "15.03.1988"
  const numMatch = date.match(/(\d{1,2})[\-/.](\d{1,2})[\-/.](\d{4})/);
  if (numMatch) {
    const day = parseInt(numMatch[1]);
    const monthNum = parseInt(numMatch[2]);
    const year = numMatch[3];
    return `${pad2(day)}/${pad2(monthNum)}/${year}`;
  }
  return date;
}

function findAllDates(text: string): string[] {
  const dates: string[] = [];
  let m;
  // Text dates: "15 March 1988", "15-Mar-1988"
  const monthPattern = MONTH_NAMES.join('|');
  const textDateRe = new RegExp(`\\d{1,2}[\\s\\/-]+(${monthPattern})[\\s\\/-]+\\d{4}`, 'gi');
  while ((m = textDateRe.exec(text)) !== null) dates.push(m[0]);
  // Numeric dates: "15/03/1988", "15-03-1988"
  const numDateRe = /\b\d{1,2}[\-/]\d{1,2}[\-/]\d{4}\b/g;
  while ((m = numDateRe.exec(text)) !== null) dates.push(m[0]);
  // Dot dates: "15.03.1988"
  const dotDateRe = /\b\d{1,2}\.\d{1,2}\.\d{4}\b/g;
  while ((m = dotDateRe.exec(text)) !== null) dates.push(m[0]);
  return dates;
}

function findYears(text: string): number[] {
  const years: number[] = [];
  let m;
  const re = /\b(19[5-9]\d|20[0-4]\d|2025|2026)\b/g;
  while ((m = re.exec(text)) !== null) years.push(parseInt(m[0]));
  return years;
}

function findEID(text: string): string {
  // Standard format: 784-XXXX-XXXXXXX-X
  let m = text.match(/\b\d{3}[-\s]\d{4}[-\s]\d{7}[-\s]\d\b/);
  if (m) return m[0].replace(/\s/g, '-');
  // Without dashes: 784198812345671
  m = text.match(/\b(\d{3})(\d{4})(\d{7})(\d)\b/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}-${m[4]}`;
  return '';
}

function findPlate(text: string): string {
  // UAE plate: "DXB-45218", "A 12345", "AB 12345", "ABC-12345"
  let m = text.match(/\b([A-Z]{2,5})[-\s]?(\d{4,5})\b/);
  if (m) return `${m[1]}-${m[2]}`;
  // Just a number with 4-5 digits that could be a plate
  m = text.match(/\b(\d{4,5})\b/);
  if (m) return m[1];
  return '';
}

function findVIN(text: string): string {
  // VIN is exactly 17 chars, no I, O, Q
  let m = text.match(/\b[A-HJ-NPR-Z0-9]{17}\b/);
  if (m) return m[0];
  // With spaces/dashes
  m = text.match(/\b([A-HJ-NPR-Z0-9][\s\-]?){17}\b/);
  if (m) return m[0].replace(/[\s\-]/g, '');
  return '';
}

function findLicenseNumber(text: string): string {
  // Various formats: "DL-12345-2020", "AB12345", 8+ digits
  let m = text.match(/\b[A-Z]{2,5}[-]?\d{4,8}\b/);
  if (m) return m[0];
  m = text.match(/\b\d{8,12}\b/);
  if (m) return m[0];
  return '';
}

function findValueAfterKeyword(lines: string[], keywords: string[]): string {
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    for (const kw of keywords) {
      const kwLower = kw.toLowerCase();
      const idx = lower.indexOf(kwLower);
      if (idx !== -1) {
        // Value after keyword on same line
        const after = lines[i].slice(idx + kw.length).replace(/^[:\s\-._|]+/, '').trim();
        if (after && after.length >= 2 && after.length <= 60) return after;
        // Value on the next line
        if (i + 1 < lines.length) {
          const next = lines[i + 1].trim();
          if (next && next.length >= 2 && next.length <= 60 && !next.toLowerCase().includes(kwLower)) return next;
        }
      }
    }
  }
  return '';
}

function findName(lines: string[]): string {
  // Try keyword first
  const fromKw = findValueAfterKeyword(lines, ['name', 'full name']);
  if (fromKw && /[a-zA-Z]/.test(fromKw) && !/\d/.test(fromKw)) return fromKw;

  // Find lines that look like names: 2-5 words, mostly capitalized, no numbers
  const skipWords = /^(license|card|number|date|expiry|issue|united|emirates|arab|vehicle|plate|year|color|model|make|insurance|motor|class|category|type|code|engine|vin|registration|owner|front|back|side|page|the|and|of|for|this|that|with|from|your|our|their|his|her|mr|mrs|dr)$/i;
  for (const line of lines) {
    const words = line.split(/\s+/);
    if (words.length >= 2 && words.length <= 6) {
      const allWords = words.every(w => /^[A-Za-z]+$/.test(w));
      const noNumbers = !/\d/.test(line);
      const hasCapitalized = words.every(w => /^[A-Z]/.test(w));
      const noSkipWords = !words.some(w => skipWords.test(w));
      if (allWords && noNumbers && hasCapitalized && noSkipWords) return line;
    }
  }
  return '';
}

function findNationality(text: string, lines: string[]): string {
  const fromKw = findValueAfterKeyword(lines, ['nationality']);
  if (fromKw && fromKw.length > 2) return fromKw;
  const lower = text.toLowerCase();
  for (const nat of NATIONALITIES) {
    if (lower.includes(nat.toLowerCase())) return nat;
  }
  if (lower.includes('emir') || lower.includes('u.a.e') || lower.includes('uae') || lower.includes('u a e')) {
    return 'United Arab Emirates';
  }
  return '';
}

function findGender(text: string, lines?: string[]): string {
  // Try keyword first: "Sex: F" or "Sex: Female"
  if (lines) {
    const fromKw = findValueAfterKeyword(lines, ['sex', 'gender']);
    if (fromKw) {
      const lower = fromKw.toLowerCase();
      if (lower.startsWith('f') || lower.includes('female')) return 'Female';
      if (lower.startsWith('m') || lower.includes('male')) return 'Male';
    }
  }
  const lower = text.toLowerCase();
  if (lower.includes('female')) return 'Female';
  if (lower.includes('male')) return 'Male';
  // "Sex F" or "Sex: F"
  const sexMatch = text.match(/\bsex[\s:]*(f|m)\b/i);
  if (sexMatch) {
    return sexMatch[1].toLowerCase() === 'f' ? 'Female' : 'Male';
  }
  return '';
}

function findVehicleMake(text: string): string {
  for (const make of VEHICLE_MAKES) {
    const re = new RegExp(`\\b${make.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
    if (re.test(text)) return make;
  }
  return '';
}

function findVehicleModel(text: string, make: string): string {
  const models = VEHICLE_MODELS[make];
  if (models) {
    for (const model of models) {
      const re = new RegExp(`\\b${model.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (re.test(text)) return model;
    }
  }
  const lines = toLines(text);
  const fromKw = findValueAfterKeyword(lines, ['model']);
  if (fromKw) return fromKw;
  return '';
}

function findColor(text: string, lines: string[]): string {
  const fromKw = findValueAfterKeyword(lines, ['color', 'colour']);
  if (fromKw) {
    for (const c of VEHICLE_COLORS) {
      if (fromKw.toLowerCase().includes(c.toLowerCase())) return c;
    }
    return fromKw;
  }
  const lower = text.toLowerCase();
  for (const c of VEHICLE_COLORS) {
    if (lower.includes(c.toLowerCase())) return c;
  }
  return '';
}

// ===== MAIN PARSER =====
export function parseDocument(text: string, category: string): { label: string; value: string; confidence: number }[] {
  const lines = toLines(text);

  if (category === 'emirates-id') {
    const dates = findAllDates(text);
    const years = findYears(text);
    const name = findName(lines);
    const nationality = findNationality(text, lines);
    const gender = findGender(text, lines);
    const eid = findEID(text);

    let dob = '', expiry = '';
    if (dates.length >= 2) {
      const dated = dates.map(d => ({ raw: d, year: parseInt((d.match(/\d{4}/) || ['0'])[0]) }));
      dated.sort((a, b) => a.year - b.year);
      dob = normalizeDate(dated[0].raw);
      expiry = normalizeDate(dated[dated.length - 1].raw);
    } else if (dates.length === 1) {
      const yr = parseInt((dates[0].match(/\d{4}/) || ['0'])[0]);
      if (yr < 2006) dob = normalizeDate(dates[0]);
      else expiry = normalizeDate(dates[0]);
    }
    if (!dob && years.length > 0) {
      const earliestYear = Math.min(...years);
      if (earliestYear < 2006) dob = String(earliestYear);
    }

    return [
      { label: 'Full Name', value: name || 'Not found', confidence: name ? 88 : 20 },
      { label: 'Nationality', value: nationality || 'Not found', confidence: nationality ? 82 : 20 },
      { label: 'Date of Birth', value: dob || 'Not found', confidence: dob ? 82 : 20 },
      { label: 'ID Number', value: eid || 'Not found', confidence: eid ? 92 : 20 },
      { label: 'Expiry Date', value: expiry || 'Not found', confidence: expiry ? 78 : 20 },
      { label: 'Sex', value: gender || 'Not found', confidence: gender ? 85 : 20 },
    ];
  }

  if (category === 'driving-license') {
    const dates = findAllDates(text);
    const name = findName(lines);
    const nationality = findNationality(text, lines);
    const gender = findGender(text, lines);

    // UAE driving license number: typically 8+ digits, sometimes prefixed
    // Traffic code number is different — it's a short number on the license
    // License number is the long one (8-12 digits)
    let licenseNo = '';
    // Look for "License No" / "Licence No" / "License Number" keyword first
    const fromKw = findValueAfterKeyword(lines, ['license no', 'licence no', 'license number', 'licence number', 'lic no']);
    if (fromKw) {
      licenseNo = fromKw.replace(/[^a-zA-Z0-9\-]/g, '');
    }
    if (!licenseNo) {
      // Look for long digit sequences (8-12 digits) — that's the license number
      const longDigits = text.match(/\b\d{8,12}\b/g);
      if (longDigits) {
        // Pick the longest one
        licenseNo = longDigits.sort((a, b) => b.length - a.length)[0];
      }
    }

    // Traffic code number — shorter, usually labelled "Traffic Code" or "TC No"
    let trafficCode = findValueAfterKeyword(lines, ['traffic code', 'tc no', 'tc number', 'traffic file', 'traffic no']);
    if (!trafficCode) {
      // Traffic code is typically a short number (4-7 digits) labelled differently
      const tcMatch = text.match(/(?:traffic|tc)[\s:]*\d{4,7}/i);
      if (tcMatch) trafficCode = tcMatch[0].replace(/[^\d]/g, '');
    }

    let issueDate = '', expiryDate = '';
    if (dates.length >= 2) {
      const dated = dates.map(d => ({ raw: d, year: parseInt((d.match(/\d{4}/) || ['0'])[0]) }));
      dated.sort((a, b) => a.year - b.year);
      issueDate = normalizeDate(dated[0].raw);
      expiryDate = normalizeDate(dated[dated.length - 1].raw);
    } else if (dates.length === 1) {
      const yr = parseInt((dates[0].match(/\d{4}/) || ['0'])[0]);
      if (yr < 2024) issueDate = normalizeDate(dates[0]);
      else expiryDate = normalizeDate(dates[0]);
    }

    // Issue/expiry from keywords if date parsing missed them
    if (!issueDate) {
      const issueKw = findValueAfterKeyword(lines, ['issue date', 'date of issue', 'issued']);
      if (issueKw) issueDate = normalizeDate(issueKw);
    }
    if (!expiryDate) {
      const expKw = findValueAfterKeyword(lines, ['expiry date', 'date of expiry', 'expires', 'valid until', 'valid to']);
      if (expKw) expiryDate = normalizeDate(expKw);
    }

    // Driver name — try keyword, then heuristic
    const driverName = findValueAfterKeyword(lines, ['name', 'driver name', 'full name']) || name;

    // Nationality — try keyword, then search
    const driverNationality = findValueAfterKeyword(lines, ['nationality']) || nationality;

    const categories = findValueAfterKeyword(lines, ['category', 'class', 'categories', 'type', 'vehicle categories']) || 'Light Vehicle';

    return [
      { label: 'License Number', value: licenseNo || 'Not found', confidence: licenseNo ? 85 : 20 },
      { label: 'Traffic Code Number', value: trafficCode || 'Not found', confidence: trafficCode ? 75 : 20 },
      { label: 'Issue Date', value: issueDate || 'Not found', confidence: issueDate ? 78 : 20 },
      { label: 'Expiry Date', value: expiryDate || 'Not found', confidence: expiryDate ? 75 : 20 },
      { label: 'Vehicle Categories', value: categories, confidence: categories !== 'Light Vehicle' ? 72 : 40 },
      { label: 'Driver Name', value: driverName || 'Not found', confidence: driverName ? 82 : 20 },
      { label: 'Nationality', value: driverNationality || 'Not found', confidence: driverNationality ? 78 : 20 },
    ];
  }

  if (category === 'vehicle-registration') {
    const dates = findAllDates(text);
    const years = findYears(text);
    const make = findVehicleMake(text);
    const model = make ? findVehicleModel(text, make) : '';
    const vin = findVIN(text);
    const color = findColor(text, lines);
    const owner = findValueAfterKeyword(lines, ['owner', 'owner name']) || findName(lines);

    // Separate plate code (letters, e.g. "DXB" or "AA") from plate number (digits, e.g. "45218" or "23911")
    let plateCode = '';
    let plateNumber = '';

    // Try keyword first
    const plateKw = findValueAfterKeyword(lines, ['plate', 'plate no', 'plate number', 'registration no', 'reg no']);
    if (plateKw) {
      const codeMatch = plateKw.match(/([A-Z]{2,5})/);
      const numMatch = plateKw.match(/(\d{4,5})/);
      if (codeMatch) plateCode = codeMatch[1];
      if (numMatch) plateNumber = numMatch[1];
    }

    // Fall back to pattern matching: "DXB-45218", "A 12345", "AA 23911"
    if (!plateCode || !plateNumber) {
      const plateMatch = text.match(/\b([A-Z]{2,5})[-\s]?(\d{4,5})\b/);
      if (plateMatch) {
        if (!plateCode) plateCode = plateMatch[1];
        if (!plateNumber) plateNumber = plateMatch[2];
      }
    }

    // If still no match, try to find them separately
    if (!plateCode) {
      // Common UAE plate codes
      const codeMatch = text.match(/\b(DXB|AUH|SHJ|AJM|FUJ|RAK|UAQ|AA|AB|BA|BB|BC)\b/);
      if (codeMatch) plateCode = codeMatch[1];
    }
    if (!plateNumber) {
      const numMatch = text.match(/\b(\d{4,5})\b/);
      if (numMatch) plateNumber = numMatch[1];
    }

    // Engine number — try keyword first, then pattern (alphanumeric with digits, 6-12 chars)
    let engineNo = findValueAfterKeyword(lines, ['engine no', 'engine number', 'engine']);
    if (!engineNo) {
      // Pattern like "VQ38 385210D" or similar alphanumeric engine codes
      const engMatch = text.match(/\b([A-Z]{2,4}\d{0,3}\s*\d{4,7}[A-Z]?)\b/);
      if (engMatch) engineNo = engMatch[1];
    }

    // Vehicle Type — combined make + model as single string
    let vehicleType = '';
    if (make && model) vehicleType = `${make} ${model}`;
    else if (make) vehicleType = make;
    else {
      const vtKw = findValueAfterKeyword(lines, ['vehicle type', 'type', 'make model', 'vehicle']);
      if (vtKw) vehicleType = vtKw;
    }

    // Capacity — number of passengers/seats (e.g. "8", "7 seater")
    let capacity = findValueAfterKeyword(lines, ['capacity', 'seats', 'seating', 'no of passengers', 'passengers']);
    if (!capacity) {
      const capMatch = text.match(/\b(\d)\s*(?:seater|seat|passenger|persons|capacity)\b/i);
      if (capMatch) capacity = capMatch[1];
    }
    if (!capacity) {
      // Try standalone number near "capacity" keyword
      const capMatch = text.match(/capacity[\s:]*\d+/i);
      if (capMatch) capacity = capMatch[0].replace(/[^\d]/g, '');
    }

    let regExpiry = '';
    if (dates.length > 0) {
      const dated = dates.map(d => ({ raw: d, year: parseInt((d.match(/\d{4}/) || ['0'])[0]) }));
      dated.sort((a, b) => b.year - a.year);
      regExpiry = normalizeDate(dated[0].raw);
    }
    if (!regExpiry) {
      const expKw = findValueAfterKeyword(lines, ['expiry', 'expiry date', 'valid until', 'expires']);
      if (expKw) regExpiry = normalizeDate(expKw);
    }

    let year = '';
    const yearCandidates = years.filter(y => y >= 1990 && y <= 2026);
    if (yearCandidates.length > 0) {
      year = String(Math.max(...yearCandidates.filter(y => y <= new Date().getFullYear())));
      if (!year) year = String(yearCandidates[0]);
    }

    return [
      { label: 'Plate Code', value: plateCode || 'Not found', confidence: plateCode ? 85 : 20 },
      { label: 'Plate Number', value: plateNumber || 'Not found', confidence: plateNumber ? 85 : 20 },
      { label: 'Vehicle Type', value: vehicleType || 'Not found', confidence: vehicleType ? 85 : 20 },
      { label: 'Year', value: year || 'Not found', confidence: year ? 90 : 20 },
      { label: 'VIN Number', value: vin || 'Not found', confidence: vin ? 82 : 20 },
      { label: 'Registration Expiry', value: regExpiry || 'Not found', confidence: regExpiry ? 75 : 20 },
      { label: 'Owner Name', value: owner || 'Not found', confidence: owner ? 80 : 20 },
      { label: 'Vehicle Color', value: color || 'Not found', confidence: color ? 72 : 20 },
      { label: 'Engine Number', value: engineNo || 'Not found', confidence: engineNo ? 75 : 20 },
      { label: 'Capacity', value: capacity || 'Not found', confidence: capacity ? 95 : 20 },
    ];
  }

  return [];
}

// ===== FULL EXTRACTION PIPELINE =====
export async function extractFromFiles(
  files: { dataUrl: string; category: string; side: string }[],
  onProgress?: (category: string, side: string, progress: number) => void,
): Promise<{ data: ExtractedData; rawText: Record<string, string> }> {
  const result: ExtractedData = {};
  const rawText: Record<string, string> = {};

  // Group files by category
  const byCategory: Record<string, typeof files> = {};
  for (const f of files) {
    if (!byCategory[f.category]) byCategory[f.category] = [];
    byCategory[f.category].push(f);
  }

  for (const [category, catFiles] of Object.entries(byCategory)) {
    let mergedText = '';

    for (const f of catFiles) {
      try {
        if (f.dataUrl.startsWith('data:image')) {
          const text = await runOCROnImage(f.dataUrl);
          mergedText += text + '\n---\n';
        }
        if (onProgress) onProgress(category, f.side, 100);
      } catch (e) {
        console.error(`OCR failed for ${category}/${f.side}:`, e);
        if (onProgress) onProgress(category, f.side, 100);
      }
    }

    console.log(`[OCR] Raw text for ${category}:`, mergedText.substring(0, 500));
    rawText[category] = mergedText;

    const fields = parseDocument(mergedText, category);
    if (fields.length > 0) {
      result[category] = fields;
    }
  }

  return { data: result, rawText };
}