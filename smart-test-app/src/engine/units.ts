type Dim = 'force' | 'inertia' | 'energy' | 'length' | 'speed' | 'torque' | 'time' | 'angle' | 'mr' | 'mass' | 'power' | 'none' | 'stiffness' | 'damping' | 'freq' | 'percent' | 'spenergy' | 'temp' | 'massflow' | 'volume' | 'ssc' | 'pressure' | 'conc' | 'rate' | 'rateMin' | 'wave' | 'degC';
interface Unit { dim: Dim; k: number }
export const UNITS: Record<string, Unit> = {
  '–': { dim: 'none', k: 1 }, '°C': { dim: 'degC', k: 1 }, '1/s': { dim: 'rate', k: 1 }, '1/min': { dim: 'rateMin', k: 1 }, '1/m': { dim: 'wave', k: 1 },
  '%': { dim: 'percent', k: 1 },
  'N/m': { dim: 'stiffness', k: 1 }, 'kN/m': { dim: 'stiffness', k: 1000 }, 'N·s/m': { dim: 'damping', k: 1 }, Hz: { dim: 'freq', k: 1 },
  'kJ/kg': { dim: 'spenergy', k: 1 }, K: { dim: 'temp', k: 1 }, 'kg/s': { dim: 'massflow', k: 1 }, 'kg/min': { dim: 'massflow', k: 1 / 60 }, 'm³': { dim: 'volume', k: 1 }, 'kg/kWh': { dim: 'ssc', k: 1 },
  kPa: { dim: 'pressure', k: 1 }, bar: { dim: 'pressure', k: 100 }, 'kg/kg': { dim: 'conc', k: 1 },
  N: { dim: 'force', k: 1 }, kN: { dim: 'force', k: 1000 },
  'kg·m²': { dim: 'inertia', k: 1 },
  J: { dim: 'energy', k: 1 }, kJ: { dim: 'energy', k: 1000 },
  'N·m': { dim: 'torque', k: 1 },
  m: { dim: 'length', k: 1 }, mm: { dim: 'length', k: 0.001 }, cm: { dim: 'length', k: 0.01 },
  'rad/s': { dim: 'speed', k: 1 }, rpm: { dim: 'speed', k: Math.PI / 30 },
  s: { dim: 'time', k: 1 }, min: { dim: 'time', k: 60 },
  '°': { dim: 'angle', k: 1 },
  'kg·m': { dim: 'mr', k: 1 }, kg: { dim: 'mass', k: 1 },
  W: { dim: 'power', k: 1 }, kW: { dim: 'power', k: 1000 }, MW: { dim: 'power', k: 1e6 },
};
export const convert = (v: number, from: string, to: string): number | null =>
  UNITS[from] && UNITS[to] && UNITS[from].dim === UNITS[to].dim ? (v * UNITS[from].k) / UNITS[to].k : null;
