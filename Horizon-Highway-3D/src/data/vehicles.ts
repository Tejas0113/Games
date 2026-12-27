import { VehicleConfig } from '../types';

export const VEHICLES: VehicleConfig[] = [
  {
    id: 'gt_sedan',
    name: 'Aero GT Grand Tourer',
    category: 'Standard Car',
    tagline: 'Smooth, whisper-quiet highway luxury cruising',
    description: 'A modern aerodynamic touring sedan with sleek LED optics, precision handling, and a balanced twin-turbo engine tuned for serene long-distance journeys.',
    topSpeed: 230,
    acceleration: 4.8,
    handling: 8.5,
    mass: 1650,
    engineSoundType: 'sport',
    defaultColor: '#1E3A8A',
    availableColors: [
      { name: 'Royal Sapphire', hex: '#1E3A8A', roughness: 0.2, metalness: 0.8 },
      { name: 'Pure Pearl', hex: '#F3F4F6', roughness: 0.15, metalness: 0.4 },
      { name: 'Midnight Onyx', hex: '#111827', roughness: 0.1, metalness: 0.9 },
      { name: 'Crimson Velvet', hex: '#991B1B', roughness: 0.25, metalness: 0.7 },
      { name: 'Titanium Slate', hex: '#4B5563', roughness: 0.3, metalness: 0.85 }
    ],
    features: ['Adaptive Cruise', 'Active Aerodynamics', 'Illuminated Grille', 'Surround Sound Audio'],
    dimensions: { length: 4.8, width: 1.9, height: 1.4 }
  },
  {
    id: 'f1_racer',
    name: 'Apex Horizon Formula 1',
    category: 'Formula One Car',
    tagline: 'Ultra-lightweight aerodynamic marvel with instant throttle response',
    description: 'An open-wheel championship racing formula car featuring multi-element front and rear wings, halo safety cell, exposed suspension arms, and a high-revving V10 acoustic masterpiece.',
    topSpeed: 330,
    acceleration: 2.2,
    handling: 10.0,
    mass: 798,
    engineSoundType: 'v10_f1',
    defaultColor: '#DC2626',
    availableColors: [
      { name: 'Scuderia Scarlet', hex: '#DC2626', roughness: 0.1, metalness: 0.6 },
      { name: 'Silver Arrow', hex: '#E5E7EB', roughness: 0.05, metalness: 0.95 },
      { name: 'Electric Papaya', hex: '#EA580C', roughness: 0.15, metalness: 0.7 },
      { name: 'Racing British Green', hex: '#065F46', roughness: 0.2, metalness: 0.8 },
      { name: 'Cyber Neon Cyan', hex: '#06B6D4', roughness: 0.1, metalness: 0.85 }
    ],
    features: ['Ground Effect Diffuser', 'DRS Rear Wing', 'Open Wheel Geometry', 'High-RPM Symphony'],
    dimensions: { length: 5.2, width: 2.0, height: 1.0 }
  },
  {
    id: 'cruiser_moto',
    name: 'Thunderbolt V-Twin Cruiser',
    category: 'Motorcycle',
    tagline: 'Classic low-slung cruiser with rhythmic acoustic thumping',
    description: 'An iconic American-style touring motorcycle with swept handlebars, chrome teardrop tank, deep leather saddle, twin staggered chrome exhaust pipes, and relaxed riding dynamics.',
    topSpeed: 195,
    acceleration: 4.2,
    handling: 8.8,
    mass: 320,
    engineSoundType: 'cruiser_low',
    defaultColor: '#78350F',
    availableColors: [
      { name: 'Burnt Bourbon', hex: '#78350F', roughness: 0.25, metalness: 0.75 },
      { name: 'Shadow Black', hex: '#0F172A', roughness: 0.15, metalness: 0.9 },
      { name: 'Candy Apple Red', hex: '#B91C1C', roughness: 0.18, metalness: 0.82 },
      { name: 'Heritage Chrome White', hex: '#FAFAFA', roughness: 0.1, metalness: 0.5 }
    ],
    features: ['V-Twin Rhythm', 'Deep Lean Angle', 'Chrome Accents', 'Teardrop Fuel Cell'],
    dimensions: { length: 2.4, width: 0.9, height: 1.2 }
  },
  {
    id: 'superbike_racer',
    name: 'Phantom Superbike RR',
    category: 'Racing Bike',
    tagline: 'Laser-precise supersport agility with neon illuminated aerodynamics',
    description: 'A track-bred superbike with razor-sharp carbon fairings, integrated aerodynamic winglets, high-mounted titanium exhaust, and an aggressive forward-leaning posture.',
    topSpeed: 300,
    acceleration: 2.8,
    handling: 9.6,
    mass: 195,
    engineSoundType: 'bike_high',
    defaultColor: '#10B981',
    availableColors: [
      { name: 'Kawasaki Emerald', hex: '#10B981', roughness: 0.15, metalness: 0.7 },
      { name: 'Racing Fluorescent Yellow', hex: '#EAB308', roughness: 0.2, metalness: 0.6 },
      { name: 'Stealth Matte Black', hex: '#18181B', roughness: 0.6, metalness: 0.3 },
      { name: 'Hyper Blue Laser', hex: '#2563EB', roughness: 0.1, metalness: 0.85 }
    ],
    features: ['Aerodynamic Winglets', 'Supersonic Acceleration', 'Full Carbon Fairings', 'Quick-Shifter'],
    dimensions: { length: 2.1, width: 0.8, height: 1.15 }
  },
  {
    id: 'funny_chevy',
    name: 'Blower \'57 Funny Classic Chevy',
    category: 'Funny Chevrolet Car',
    tagline: 'High-power vintage hot rod with an exposed supercharger blower and full highway speed',
    description: 'A hilarious yet ridiculously fast classic Chevrolet hot rod featuring a huge polished triple-butterfly scoop protruding through the hood, spinning belt pulley, side exhaust pipes, and custom vintage horn.',
    topSpeed: 275,
    acceleration: 3.4,
    handling: 7.2,
    mass: 1420,
    engineSoundType: 'v8',
    defaultColor: '#F59E0B',
    availableColors: [
      { name: 'Flaming Tangerine', hex: '#F59E0B', roughness: 0.2, metalness: 0.7 },
      { name: 'Cherry Bomb Sparkle', hex: '#BE123C', roughness: 0.15, metalness: 0.85 },
      { name: 'Aqua Turquoise Retro', hex: '#0D9488', roughness: 0.2, metalness: 0.65 },
      { name: 'Gloss Canary Yellow', hex: '#FACC15', roughness: 0.18, metalness: 0.6 }
    ],
    features: ['Giant Hood Blower', 'Flame Exhaust Bursts', 'Retro Klaxon Horn', 'Wide Drag Slicks'],
    dimensions: { length: 4.9, width: 2.0, height: 1.55 }
  },
  {
    id: 'auto_rickshaw',
    name: 'Golden Sun Auto Rickshaw',
    category: 'Auto Rickshaw',
    tagline: 'Quirky, cheerful, nimble 3-wheeled open-air explorer',
    description: 'The beloved three-wheeler street legend with a sunny yellow roof canopy, green bottom body, single front steering wheel, open cabin sides, and an energetic twin-stroke character.',
    topSpeed: 170,
    acceleration: 5.5,
    handling: 9.0,
    mass: 420,
    engineSoundType: 'rickshaw_2stroke',
    defaultColor: '#EAB308',
    availableColors: [
      { name: 'Classic Yellow & Green', hex: '#EAB308', roughness: 0.35, metalness: 0.3 },
      { name: 'Coastal Sky Blue', hex: '#38BDF8', roughness: 0.3, metalness: 0.4 },
      { name: 'Sunset Terracotta', hex: '#EA580C', roughness: 0.35, metalness: 0.35 },
      { name: 'Festive Purple', hex: '#9333EA', roughness: 0.3, metalness: 0.4 }
    ],
    features: ['Nimble 3-Wheel Turn', 'Open Panoramic Cabin', 'Tuk-Tuk Melodic Beep', 'Retro Canopy Roof'],
    dimensions: { length: 2.7, width: 1.3, height: 1.7 }
  },
  {
    id: 'scenic_bus',
    name: 'Horizon Express Panoramic Bus',
    category: 'Bus',
    tagline: 'Expansive glass vista coach with gentle road glide',
    description: 'A grand long-distance luxury touring coach with panoramic glass windows, interior passenger ambient lighting, dual rear stabilizing axles, and an elevated vantage point.',
    topSpeed: 165,
    acceleration: 7.2,
    handling: 6.5,
    mass: 14500,
    engineSoundType: 'diesel_heavy',
    defaultColor: '#0284C7',
    availableColors: [
      { name: 'Pacific Ocean Blue', hex: '#0284C7', roughness: 0.2, metalness: 0.7 },
      { name: 'Alpine Snow White', hex: '#F8FAFC', roughness: 0.15, metalness: 0.4 },
      { name: 'Meadow Fern Green', hex: '#15803D', roughness: 0.25, metalness: 0.6 },
      { name: 'Sunset Gold Horizon', hex: '#D97706', roughness: 0.2, metalness: 0.75 }
    ],
    features: ['Panoramic Vista Windows', 'Ambient Cabin Glow', 'Triple Axle Stability', 'High Vantage Point'],
    dimensions: { length: 11.5, width: 2.5, height: 3.4 }
  },
  {
    id: 'ambulance',
    name: 'Lifeline Responder Ambulance',
    category: 'Ambulance',
    tagline: 'Swift emergency cruiser with dual alternating roof beacons',
    description: 'A state-of-the-art rescue vehicle fitted with bright alternating red and blue emergency lightbars, clean white exterior with high-visibility reflective striping, and swift turbo diesel response.',
    topSpeed: 210,
    acceleration: 4.9,
    handling: 7.8,
    mass: 3400,
    engineSoundType: 'van_diesel',
    defaultColor: '#FFFFFF',
    availableColors: [
      { name: 'Paramedic Bright White', hex: '#FFFFFF', roughness: 0.15, metalness: 0.3 },
      { name: 'Safety Fluorescent Lime', hex: '#84CC16', roughness: 0.2, metalness: 0.4 },
      { name: 'High-Vis Rescue Orange', hex: '#F97316', roughness: 0.2, metalness: 0.5 }
    ],
    features: ['Flashing Emergency Beacons', 'Dual Tone Siren / Horn', 'Reflective Striping', 'High-Torque Turbo'],
    dimensions: { length: 5.8, width: 2.2, height: 2.4 }
  },
  {
    id: 'heavy_truck',
    name: 'Titan Long-Hauler Semi Truck',
    category: 'Truck',
    tagline: 'Mighty chrome front grille with dual vertical chimney stacks',
    description: 'An imposing American-style heavy duty prime mover truck complete with massive chrome front grille, towering dual vertical exhaust stacks, aerodynamic wind deflector, and deep twin air-horn blast.',
    topSpeed: 175,
    acceleration: 6.8,
    handling: 6.0,
    mass: 9200,
    engineSoundType: 'diesel_heavy',
    defaultColor: '#4338CA',
    availableColors: [
      { name: 'Midnight Indigo', hex: '#4338CA', roughness: 0.25, metalness: 0.8 },
      { name: 'Crimson Bull', hex: '#991B1B', roughness: 0.2, metalness: 0.75 },
      { name: 'Raw Silver Steel', hex: '#9CA3AF', roughness: 0.1, metalness: 0.95 },
      { name: 'Forest Evergreen', hex: '#064E3B', roughness: 0.3, metalness: 0.7 }
    ],
    features: ['Massive Chrome Grille', 'Dual Chrome Stacks', 'Deep Air-Horn', 'Commanding Road Presence'],
    dimensions: { length: 7.6, width: 2.5, height: 3.6 }
  },
  {
    id: 'cyber_hypercar',
    name: 'Vortex Quantum Hypercar',
    category: 'Futuristic Hypercar',
    tagline: 'Futuristic ultra-aerodynamic hypercar with full-width photon laser lightbars',
    description: 'A groundbreaking experimental hypercar featuring scissor doors styling, full-width edge-to-edge laser lights, active rear spoiler, and silent instant electric thrust.',
    topSpeed: 350,
    acceleration: 1.9,
    handling: 9.8,
    mass: 1400,
    engineSoundType: 'electric',
    defaultColor: '#6366F1',
    availableColors: [
      { name: 'Cyber Violet Nebula', hex: '#6366F1', roughness: 0.1, metalness: 0.9 },
      { name: 'Supernova Gold', hex: '#F59E0B', roughness: 0.08, metalness: 0.95 },
      { name: 'Liquid Mercury', hex: '#CBD5E1', roughness: 0.05, metalness: 0.98 },
      { name: 'Stealth Carbon Matrix', hex: '#09090B', roughness: 0.4, metalness: 0.8 }
    ],
    features: ['Photon Light Strip', 'Active Wing Aero', 'Whisper-Quiet Warp Speed', 'Low Center of Gravity'],
    dimensions: { length: 4.7, width: 2.1, height: 1.15 }
  },
  {
    id: 'retro_convertible',
    name: 'Riviera \'64 Vintage Roadster',
    category: 'Classic Convertible',
    tagline: 'Open-air retro coastal cruising with wooden dash and wire spoke wheels',
    description: 'A timeless European open-top roadster with curved chrome bumpers, vintage bullet mirrors, wire-spoke wheels, and an unhurried, graceful driving character.',
    topSpeed: 185,
    acceleration: 5.6,
    handling: 8.2,
    mass: 1050,
    engineSoundType: 'sport',
    defaultColor: '#047857',
    availableColors: [
      { name: 'Racing Meadow Green', hex: '#047857', roughness: 0.2, metalness: 0.7 },
      { name: 'Cream Vanilla Vintage', hex: '#FEF3C7', roughness: 0.25, metalness: 0.3 },
      { name: 'Deep Burgundy Wine', hex: '#881337', roughness: 0.18, metalness: 0.8 },
      { name: 'Riviera Sky Blue', hex: '#0284C7', roughness: 0.2, metalness: 0.7 }
    ],
    features: ['Open-Top Airflow', 'Wire-Spoke Rims', 'Chrome Bullet Mirrors', 'Classic Wood Dash'],
    dimensions: { length: 4.1, width: 1.7, height: 1.25 }
  },
  {
    id: 'safari_4x4',
    name: 'Overlander Trail 4x4',
    category: 'Offroad Explorer',
    tagline: 'Rugged high-clearance adventure rig with roof rack and rally spotlights',
    description: 'A built-for-anything all-terrain SUV featuring heavy-duty knobby tires, high ground clearance suspension, steel rock sliders, roof rack with bright round spotlights, and rear spare tire.',
    topSpeed: 190,
    acceleration: 5.8,
    handling: 7.5,
    mass: 2200,
    engineSoundType: 'v8',
    defaultColor: '#854D0E',
    availableColors: [
      { name: 'Safari Khaki Tan', hex: '#854D0E', roughness: 0.45, metalness: 0.3 },
      { name: 'Granite Rock Gray', hex: '#374151', roughness: 0.35, metalness: 0.5 },
      { name: 'Tundra Pine Olive', hex: '#3F6212', roughness: 0.4, metalness: 0.35 },
      { name: 'Rescue Signal Red', hex: '#B91C1C', roughness: 0.25, metalness: 0.6 }
    ],
    features: ['Roof Safari Rack', 'Quad Rally Spotlights', 'Lifted Suspension', 'Rear Mounted Spare Wheel'],
    dimensions: { length: 4.6, width: 2.0, height: 1.9 }
  }
];
