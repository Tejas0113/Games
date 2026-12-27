export type GameState = 
  | 'LOADING' 
  | 'MENU' 
  | 'PLAYING' 
  | 'PAUSED' 
  | 'GAMEOVER' 
  | 'GARAGE' 
  | 'SETTINGS' 
  | 'HOW_TO_PLAY';

export type CameraMode = 'THIRD_PERSON' | 'CHASE' | 'HOOD';

export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH' | 'ULTRA';

export type WeatherType = 'CLEAR' | 'RAIN';

export type DayNightCycle = 'AUTO' | 'DAY' | 'SUNSET' | 'NIGHT';

export type BiomeType = 'COUNTRYSIDE' | 'SUNSET_MOUNTAIN' | 'DESERT' | 'CYBER_CITY';

export interface CarStats {
  id: string;
  name: string;
  category: string;
  topSpeedKmh: number;
  acceleration: number; // m/s^2 factor
  handling: number;     // responsiveness factor
  braking: number;
  unlocked: boolean;
  unlockDistanceKm?: number;
  color: string;
  colors: string[];
  description: string;
}

export interface GameSettings {
  graphics: GraphicsQuality;
  soundEnabled: boolean;
  musicEnabled: boolean;
  soundVolume: number;
  musicVolume: number;
  mouseSteering: boolean;
  cameraShake: boolean;
  weather: 'AUTO' | 'CLEAR' | 'RAIN';
  dayNight: DayNightCycle;
  showFps: boolean;
  speedUnit: 'KMH' | 'MPH';
}

export interface GameStats {
  distanceMeters: number;
  speedKmh: number;
  topSpeedReachedKmh: number;
  score: number;
  nearMisses: number;
  combo: number;
  overtakes: number;
  timePlayedSeconds: number;
  bestDistanceMeters: number;
  bestScore: number;
  isNewRecord: boolean;
}

export interface TrafficVehicleData {
  id: number;
  type: 'SEDAN' | 'SUV' | 'SPORT' | 'TRUCK' | 'POLICE';
  lane: number; // -1 (left), 0 (center), 1 (right)
  targetLane: number;
  isChangingLane: boolean;
  laneChangeProgress: number;
  speedKmh: number;
  targetSpeedKmh: number;
  z: number;
  x: number;
  width: number;
  length: number;
  height: number;
  color: string;
  nearMissed: boolean;
  overtaken: boolean;
}

export interface ToastMessage {
  id: string;
  text: string;
  subtext?: string;
  type: 'near-miss' | 'record' | 'combo' | 'zone';
  points?: number;
  timestamp: number;
}
