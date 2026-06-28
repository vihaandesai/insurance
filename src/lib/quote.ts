import { ExtractedData } from './store';

const insurerRates: Record<string, { name: string; baseRate: number; comprehensive: number; thirdParty: number }> = {
  aig: { name: 'AIG Insurance', baseRate: 3200, comprehensive: 600, thirdParty: 300 },
  tokioMarine: { name: 'Tokio Marine', baseRate: 3000, comprehensive: 500, thirdParty: 280 },
  sukoon: { name: 'Sukoon Insurance', baseRate: 3400, comprehensive: 700, thirdParty: 350 },
  liwa: { name: 'Liwa Insurance', baseRate: 2800, comprehensive: 450, thirdParty: 250 },
};

export interface QuoteResult {
  quotes: { insurerKey: string; insurer: string; comprehensive: number; thirdParty: number }[];
  vehicle: { make: string; model: string; year: string; plate: string; vin: string; color: string };
  driver: { name: string; age: number; nationality: string };
  factors: { vehicleAgeFactor: number; makeFactor: number; suvFactor: number; ageFactor: number };
}

export function calculateQuote(data: ExtractedData): QuoteResult {
  const vehicleReg = data['vehicle-registration'] || [];
  const emiratesId = data['emirates-id'] || [];

  const getVal = (cat: typeof vehicleReg, label: string) => cat.find(f => f.label === label)?.value || '';

  const vehicleType = getVal(vehicleReg, 'Vehicle Type');
  const year = parseInt(getVal(vehicleReg, 'Year')) || 2020;
  const plate = getVal(vehicleReg, 'Plate Number');
  const vin = getVal(vehicleReg, 'VIN Number');
  const color = getVal(vehicleReg, 'Vehicle Color');
  const driverName = getVal(emiratesId, 'Full Name');
  const dob = getVal(emiratesId, 'Date of Birth');
  const nationality = getVal(emiratesId, 'Nationality');

  // Parse make/model from combined "Vehicle Type" field
  const makeMatch = vehicleType.split(/\s+/);
  const make = makeMatch[0] || '';
  const model = makeMatch.slice(1).join(' ') || '';

  let age = 35;
  if (dob) {
    const birthYear = parseInt(dob.match(/\d{4}/)?.[0] || '1990');
    age = new Date().getFullYear() - birthYear;
  }

  const vehicleAge = new Date().getFullYear() - year;
  const vehicleAgeFactor = vehicleAge <= 1 ? 1.3 : vehicleAge <= 3 ? 1.15 : vehicleAge <= 5 ? 1.0 : vehicleAge <= 10 ? 0.85 : 0.7;

  const luxuryMakes = ['Mercedes', 'BMW', 'Audi', 'Lexus', 'Porsche', 'Range Rover', 'Land Rover', 'Bentley', 'Ferrari'];
  const isLuxury = luxuryMakes.some(m => make.toLowerCase().includes(m.toLowerCase()));
  const makeFactor = isLuxury ? 1.5 : 1.0;

  const suvModels = ['Land Cruiser', 'Patrol', 'X5', 'Q7', 'G-Class', 'RX'];
  const isSUV = suvModels.some(m => model.toLowerCase().includes(m.toLowerCase()));
  const suvFactor = isSUV ? 1.2 : 1.0;

  const ageFactor = age < 25 ? 1.4 : age < 35 ? 1.1 : age < 50 ? 1.0 : age < 65 ? 0.9 : 1.1;

  const quotes = Object.entries(insurerRates).map(([key, insurer]) => {
    const comprehensive = Math.round((insurer.baseRate + insurer.comprehensive) * vehicleAgeFactor * makeFactor * suvFactor * ageFactor / 10) * 10;
    const thirdParty = Math.round((insurer.baseRate + insurer.thirdParty) * vehicleAgeFactor * makeFactor * suvFactor * ageFactor / 10) * 10;
    return { insurerKey: key, insurer: insurer.name, comprehensive, thirdParty };
  });

  quotes.sort((a, b) => a.comprehensive - b.comprehensive);

  return {
    quotes,
    vehicle: { make, model, year: String(year), plate, vin, color },
    driver: { name: driverName, age, nationality },
    factors: { vehicleAgeFactor, makeFactor, suvFactor, ageFactor },
  };
}