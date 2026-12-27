export type WeatherType = 'day' | 'sunset' | 'autumn' | 'rainy' | 'night';

export type CameraView = 'chase' | 'cinematic' | 'hood' | 'cockpit';

export interface VehicleColor {
  name: string;
  hex: string;
  roughness: number;
  metalness: number;
}

export interface VehicleConfig {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  topSpeed: number; // km/h
  acceleration: number; // 0-100 sec
  handling: number; // 1-10
  mass: number;
  engineSoundType: 'sport' | 'v8' | 'v10_f1' | 'bike_high' | 'cruiser_low' | 'rickshaw_2stroke' | 'diesel_heavy' | 'van_diesel' | 'electric';
  defaultColor: string;
  availableColors: VehicleColor[];
  features: string[];
  dimensions: {
    length: number;
    width: number;
    height: number;
  };
}

export interface WeatherPreset {
  id: WeatherType;
  name: string;
  iconName: string;
  description: string;
  skyColor: string;
  horizonColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  ambientColor: string;
  ambientIntensity: number;
  roadWetness: number;
  particleType: 'none' | 'rain' | 'autumn_leaves' | 'night_stars_dust';
  particleCount: number;
}

export interface AudioSettings {
  masterVolume: number;
  engineVolume: number;
  ambienceVolume: number;
  radioVolume: number;
  effectsVolume: number;
  isMuted: boolean;
  radioStation: number; // 0: Off, 1: Lo-Fi Chill, 2: Synthwave Cruise, 3: Ambient Meadow
}

export interface GameSettings {
  graphicsQuality: 'high' | 'medium' | 'low';
  motionBlur: boolean;
  speedLines: boolean;
  fov: number;
  cameraTilt: boolean;
  autoSteerAssist: boolean;
  cruiseControl: boolean;
  units: 'kmh' | 'mph';
}

export interface PlayerControls {
  throttle: number; // 0 to 1
  brake: number; // 0 to 1
  steer: number; // -1 to 1
  handbrake: boolean;
  boost: boolean;
  horn: boolean;
  headlights: boolean;
  wipers: boolean;
}

export interface DrivingStats {
  speed: number; // current speed in km/h
  rpm: number; // 0 to 8000
  gear: number;
  distanceTraveled: number; // in meters
  timeDriven: number; // in seconds
  topSpeedReached: number;
  currentLane: number;
}
