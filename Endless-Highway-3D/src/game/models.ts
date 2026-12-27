/**
 * Endless Highway 3D - Procedural 3D Models & Geometries
 * Generates stylized, modern, highly performant vehicles and highway scenery.
 */

import * as THREE from 'three';

// Shared materials and geometries for optimal draw-call & memory efficiency
const MAT_RUBBER = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9, metalness: 0.1 });
const MAT_RIM = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.3, metalness: 0.85 });
const MAT_GLASS = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.85 });
const MAT_CHROME = new THREE.MeshStandardMaterial({ color: 0xf4f4f5, roughness: 0.1, metalness: 0.95 });
const MAT_HEADLIGHT_ON = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2.0 });
const MAT_TAILLIGHT_ON = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff1111, emissiveIntensity: 1.8 });
const MAT_TAILLIGHT_BRAKE = new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 3.5 });
const MAT_INDICATOR_AMBER = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 2.0 });

export interface CarModelHandle {
  root: THREE.Group;
  frontWheels: THREE.Group[];
  rearWheels: THREE.Group[];
  bodyMesh: THREE.Mesh;
  brakeLights: THREE.Mesh[];
  headlights: THREE.Mesh[];
  headlightCones?: THREE.SpotLight[];
  underglow?: THREE.PointLight;
  exhaustPipes?: THREE.Vector3[];
}

/**
 * Creates a detailed stylized wheel assembly with rim and brake caliper
 */
function createWheel(radius = 0.36, width = 0.26): THREE.Group {
  const wheelGroup = new THREE.Group();

  // Rubber tire
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 16);
  tireGeo.rotateZ(Math.PI / 2);
  const tire = new THREE.Mesh(tireGeo, MAT_RUBBER);
  tire.castShadow = true;
  wheelGroup.add(tire);

  // Alloy Rim
  const rimGeo = new THREE.CylinderGeometry(radius * 0.68, radius * 0.68, width + 0.01, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const rim = new THREE.Mesh(rimGeo, MAT_RIM);
  wheelGroup.add(rim);

  // Wheel Hub / Spoke details
  const spokeGeo = new THREE.BoxGeometry(width + 0.02, radius * 1.1, radius * 0.15);
  const spoke1 = new THREE.Mesh(spokeGeo, MAT_RIM);
  const spoke2 = spoke1.clone();
  spoke2.rotateX(Math.PI / 3);
  const spoke3 = spoke1.clone();
  spoke3.rotateX((Math.PI * 2) / 3);
  wheelGroup.add(spoke1, spoke2, spoke3);

  return wheelGroup;
}

/**
 * Creates the Player Car model based on selected chassis ID
 */
export function createPlayerCar(carId: string, hexColor: string): CarModelHandle {
  const root = new THREE.Group();
  root.name = 'PlayerCar';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: 0.25,
    metalness: 0.65,
  });

  const frontWheels: THREE.Group[] = [];
  const rearWheels: THREE.Group[] = [];
  const brakeLights: THREE.Mesh[] = [];
  const headlights: THREE.Mesh[] = [];
  const exhaustPipes: THREE.Vector3[] = [];

  // Wheelbase dimensions
  let length = 4.2;
  let width = 1.9;
  let height = 1.15;
  const wheelY = 0.34;
  const wheelX = 0.92;
  let wheelZFront = 1.35;
  let wheelZRear = -1.35;

  if (carId === 'phantom_gts') {
    length = 4.6;
    width = 2.05;
    height = 1.05;
    wheelZFront = 1.5;
    wheelZRear = -1.45;
  } else if (carId === 'veloce_rs') {
    length = 4.3;
    width = 1.95;
    height = 1.12;
    wheelZFront = 1.4;
    wheelZRear = -1.38;
  }

  // 1. Lower Chassis & Main Body
  const mainChassisGeo = new THREE.BoxGeometry(width, 0.48, length);
  const mainChassis = new THREE.Mesh(mainChassisGeo, bodyMat);
  mainChassis.position.y = wheelY + 0.22;
  mainChassis.castShadow = true;
  mainChassis.receiveShadow = true;
  root.add(mainChassis);

  // 2. Aerodynamic Nose / Hood / Front Bumper
  const hoodGeo = new THREE.BoxGeometry(width * 0.94, 0.28, length * 0.38);
  const hood = new THREE.Mesh(hoodGeo, bodyMat);
  hood.position.set(0, wheelY + 0.32, length * 0.3);
  hood.rotation.x = 0.08;
  hood.castShadow = true;
  root.add(hood);

  // Front Splitter (Carbon)
  const splitterGeo = new THREE.BoxGeometry(width * 1.02, 0.06, 0.4);
  const splitter = new THREE.Mesh(splitterGeo, MAT_RUBBER);
  splitter.position.set(0, wheelY - 0.08, length * 0.48);
  root.add(splitter);

  // Front Grille
  const grilleGeo = new THREE.BoxGeometry(width * 0.65, 0.16, 0.08);
  const grille = new THREE.Mesh(grilleGeo, MAT_RUBBER);
  grille.position.set(0, wheelY + 0.12, length * 0.5 + 0.01);
  root.add(grille);

  // 3. Cabin / Greenhouse Roof & Windshield
  const cabinWidth = width * 0.8;
  const cabinLength = length * 0.48;
  const cabinHeight = height * 0.52;
  const cabinGeo = new THREE.BoxGeometry(cabinWidth, cabinHeight, cabinLength);
  const cabin = new THREE.Mesh(cabinGeo, MAT_GLASS);
  cabin.position.set(0, wheelY + 0.58, -0.15);
  cabin.castShadow = true;
  root.add(cabin);

  // Cabin Roof panel
  const roofGeo = new THREE.BoxGeometry(cabinWidth * 0.88, 0.06, cabinLength * 0.65);
  const roof = new THREE.Mesh(roofGeo, bodyMat);
  roof.position.set(0, wheelY + 0.58 + cabinHeight / 2 + 0.02, -0.2);
  roof.castShadow = true;
  root.add(roof);

  // 4. Side Mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.24, 0.1, 0.12);
  const leftMirror = new THREE.Mesh(mirrorGeo, bodyMat);
  leftMirror.position.set(-width * 0.52, wheelY + 0.5, 0.4);
  const rightMirror = new THREE.Mesh(mirrorGeo, bodyMat);
  rightMirror.position.set(width * 0.52, wheelY + 0.5, 0.4);
  root.add(leftMirror, rightMirror);

  // 5. Headlights
  const headlightGeo = new THREE.BoxGeometry(0.35, 0.1, 0.06);
  const leftHeadlight = new THREE.Mesh(headlightGeo, MAT_HEADLIGHT_ON);
  leftHeadlight.position.set(-width * 0.36, wheelY + 0.28, length * 0.5 + 0.01);
  const rightHeadlight = new THREE.Mesh(headlightGeo, MAT_HEADLIGHT_ON);
  rightHeadlight.position.set(width * 0.36, wheelY + 0.28, length * 0.5 + 0.01);
  root.add(leftHeadlight, rightHeadlight);
  headlights.push(leftHeadlight, rightHeadlight);

  // 6. Taillights & Brake Lights
  if (carId === 'phantom_gts') {
    // Continuous Cyber LED light bar
    const lightBarGeo = new THREE.BoxGeometry(width * 0.85, 0.08, 0.06);
    const lightBar = new THREE.Mesh(lightBarGeo, MAT_TAILLIGHT_ON);
    lightBar.position.set(0, wheelY + 0.34, -length * 0.5 - 0.01);
    root.add(lightBar);
    brakeLights.push(lightBar);
  } else {
    const taillightGeo = new THREE.BoxGeometry(0.34, 0.12, 0.06);
    const leftTaillight = new THREE.Mesh(taillightGeo, MAT_TAILLIGHT_ON);
    leftTaillight.position.set(-width * 0.36, wheelY + 0.32, -length * 0.5 - 0.01);
    const rightTaillight = new THREE.Mesh(taillightGeo, MAT_TAILLIGHT_ON);
    rightTaillight.position.set(width * 0.36, wheelY + 0.32, -length * 0.5 - 0.01);
    root.add(leftTaillight, rightTaillight);
    brakeLights.push(leftTaillight, rightTaillight);
  }

  // 7. Rear Spoiler / Wing (for Sport & Hypercar)
  if (carId === 'veloce_rs' || carId === 'phantom_gts') {
    const wingWidth = width * 0.95;
    const wingGeo = new THREE.BoxGeometry(wingWidth, 0.05, 0.32);
    const wing = new THREE.Mesh(wingGeo, MAT_RUBBER);
    wing.position.set(0, wheelY + 0.68, -length * 0.44);

    const wingPostGeo = new THREE.BoxGeometry(0.06, 0.28, 0.06);
    const leftPost = new THREE.Mesh(wingPostGeo, MAT_RUBBER);
    leftPost.position.set(-wingWidth * 0.35, wheelY + 0.54, -length * 0.44);
    const rightPost = new THREE.Mesh(wingPostGeo, MAT_RUBBER);
    rightPost.position.set(wingWidth * 0.35, wheelY + 0.54, -length * 0.44);

    root.add(wing, leftPost, rightPost);
  }

  // 8. Quad Titanium Exhausts
  const exhaustGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.15, 8);
  exhaustGeo.rotateX(Math.PI / 2);
  const ex1 = new THREE.Mesh(exhaustGeo, MAT_CHROME);
  ex1.position.set(-0.35, wheelY + 0.06, -length * 0.5 - 0.05);
  const ex2 = new THREE.Mesh(exhaustGeo, MAT_CHROME);
  ex2.position.set(-0.2, wheelY + 0.06, -length * 0.5 - 0.05);
  const ex3 = new THREE.Mesh(exhaustGeo, MAT_CHROME);
  ex3.position.set(0.2, wheelY + 0.06, -length * 0.5 - 0.05);
  const ex4 = new THREE.Mesh(exhaustGeo, MAT_CHROME);
  ex4.position.set(0.35, wheelY + 0.06, -length * 0.5 - 0.05);
  root.add(ex1, ex2, ex3, ex4);

  exhaustPipes.push(
    new THREE.Vector3(-0.27, wheelY + 0.06, -length * 0.52),
    new THREE.Vector3(0.27, wheelY + 0.06, -length * 0.52)
  );

  // 9. Wheels Setup
  const wFL = createWheel(wheelY, 0.26);
  wFL.position.set(-wheelX, wheelY, wheelZFront);
  const wFR = createWheel(wheelY, 0.26);
  wFR.position.set(wheelX, wheelY, wheelZFront);
  const wRL = createWheel(wheelY, 0.28);
  wRL.position.set(-wheelX, wheelY, wheelZRear);
  const wRR = createWheel(wheelY, 0.28);
  wRR.position.set(wheelX, wheelY, wheelZRear);

  root.add(wFL, wFR, wRL, wRR);
  frontWheels.push(wFL, wFR);
  rearWheels.push(wRL, wRR);

  // 10. Neon Underglow
  const underglow = new THREE.PointLight(new THREE.Color(hexColor), 1.5, 3.5);
  underglow.position.set(0, 0.15, 0);
  root.add(underglow);

  return {
    root,
    frontWheels,
    rearWheels,
    bodyMesh: mainChassis,
    brakeLights,
    headlights,
    underglow,
    exhaustPipes,
  };
}

/**
 * Creates Traffic Vehicle Models (Sedan, SUV, Sport, Semi-Truck, Police Interceptor)
 */
export function createTrafficVehicleMesh(type: string, hexColor: string): { root: THREE.Group; wheels: THREE.Group[]; brakeLights: THREE.Mesh[]; policeLights?: THREE.Mesh[] } {
  const root = new THREE.Group();
  root.name = `Traffic_${type}`;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness: 0.35,
    metalness: 0.45,
  });

  const wheels: THREE.Group[] = [];
  const brakeLights: THREE.Mesh[] = [];
  const policeLights: THREE.Mesh[] = [];

  if (type === 'TRUCK') {
    // --- 18-Wheeler Semi-Truck + Trailer ---
    const cabWidth = 2.4;
    const cabLength = 2.8;
    const cabHeight = 3.2;
    const wheelY = 0.5;

    // Cab
    const cabGeo = new THREE.BoxGeometry(cabWidth, cabHeight, cabLength);
    const cab = new THREE.Mesh(cabGeo, bodyMat);
    cab.position.set(0, wheelY + cabHeight / 2 - 0.2, 4.0);
    cab.castShadow = true;
    root.add(cab);

    // Cab windshield
    const windGeo = new THREE.BoxGeometry(cabWidth * 0.9, 1.1, 0.1);
    const wind = new THREE.Mesh(windGeo, MAT_GLASS);
    wind.position.set(0, wheelY + 2.1, 4.0 + cabLength / 2 + 0.01);
    root.add(wind);

    // Chrome Stack Exhausts
    const stackGeo = new THREE.CylinderGeometry(0.1, 0.1, 3.4, 8);
    const stackL = new THREE.Mesh(stackGeo, MAT_CHROME);
    stackL.position.set(-cabWidth * 0.52, wheelY + 1.7, 4.0 - cabLength / 2 + 0.2);
    const stackR = new THREE.Mesh(stackGeo, MAT_CHROME);
    stackR.position.set(cabWidth * 0.52, wheelY + 1.7, 4.0 - cabLength / 2 + 0.2);
    root.add(stackL, stackR);

    // Giant Cargo Trailer
    const trailerWidth = 2.5;
    const trailerHeight = 3.4;
    const trailerLength = 8.5;
    const trailerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6, metalness: 0.2 });
    const trailerGeo = new THREE.BoxGeometry(trailerWidth, trailerHeight, trailerLength);
    const trailer = new THREE.Mesh(trailerGeo, trailerMat);
    trailer.position.set(0, wheelY + trailerHeight / 2 - 0.1, -1.8);
    trailer.castShadow = true;
    root.add(trailer);

    // Trailer Taillights
    const tLightGeo = new THREE.BoxGeometry(0.3, 0.2, 0.05);
    const tL = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tL.position.set(-trailerWidth * 0.4, wheelY + 0.4, -1.8 - trailerLength / 2 - 0.01);
    const tR = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tR.position.set(trailerWidth * 0.4, wheelY + 0.4, -1.8 - trailerLength / 2 - 0.01);
    root.add(tL, tR);
    brakeLights.push(tL, tR);

    // Truck Wheels
    const zPositions = [5.0, 3.2, 2.0, -4.5, -5.6];
    zPositions.forEach((z) => {
      const wL = createWheel(wheelY, 0.35);
      wL.position.set(-1.15, wheelY, z);
      const wR = createWheel(wheelY, 0.35);
      wR.position.set(1.15, wheelY, z);
      root.add(wL, wR);
      wheels.push(wL, wR);
    });

  } else if (type === 'SUV') {
    // --- Modern Tall SUV ---
    const width = 2.0;
    const length = 4.5;
    const height = 1.65;
    const wheelY = 0.42;

    const bodyGeo = new THREE.BoxGeometry(width, 0.7, length);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(0, wheelY + 0.35, 0);
    body.castShadow = true;
    root.add(body);

    const cabinGeo = new THREE.BoxGeometry(width * 0.88, 0.75, length * 0.65);
    const cabin = new THREE.Mesh(cabinGeo, MAT_GLASS);
    cabin.position.set(0, wheelY + 0.95, -0.2);
    cabin.castShadow = true;
    root.add(cabin);

    // Roof rack
    const rackGeo = new THREE.BoxGeometry(width * 0.75, 0.08, length * 0.5);
    const rack = new THREE.Mesh(rackGeo, MAT_RUBBER);
    rack.position.set(0, wheelY + 1.36, -0.2);
    root.add(rack);

    // Taillights
    const tLightGeo = new THREE.BoxGeometry(0.3, 0.3, 0.05);
    const tL = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tL.position.set(-width * 0.38, wheelY + 0.6, -length * 0.5 - 0.01);
    const tR = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tR.position.set(width * 0.38, wheelY + 0.6, -length * 0.5 - 0.01);
    root.add(tL, tR);
    brakeLights.push(tL, tR);

    // Headlights
    const hL = new THREE.Mesh(tLightGeo, MAT_HEADLIGHT_ON);
    hL.position.set(-width * 0.38, wheelY + 0.5, length * 0.5 + 0.01);
    const hR = new THREE.Mesh(tLightGeo, MAT_HEADLIGHT_ON);
    hR.position.set(width * 0.38, wheelY + 0.5, length * 0.5 + 0.01);
    root.add(hL, hR);

    // Wheels
    const wFL = createWheel(wheelY, 0.3);
    wFL.position.set(-0.95, wheelY, 1.4);
    const wFR = createWheel(wheelY, 0.3);
    wFR.position.set(0.95, wheelY, 1.4);
    const wRL = createWheel(wheelY, 0.3);
    wRL.position.set(-0.95, wheelY, -1.4);
    const wRR = createWheel(wheelY, 0.3);
    wRR.position.set(0.95, wheelY, -1.4);
    root.add(wFL, wFR, wRL, wRR);
    wheels.push(wFL, wFR, wRL, wRR);

  } else if (type === 'POLICE') {
    // --- Highway Patrol Interceptor ---
    const width = 1.9;
    const length = 4.3;
    const wheelY = 0.34;

    const bodyGeo = new THREE.BoxGeometry(width, 0.5, length);
    const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.3, metalness: 0.5 }));
    body.position.set(0, wheelY + 0.25, 0);
    body.castShadow = true;
    root.add(body);

    // White door panel decal
    const doorGeo = new THREE.BoxGeometry(width + 0.01, 0.48, length * 0.45);
    const door = new THREE.Mesh(doorGeo, new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 }));
    door.position.set(0, wheelY + 0.25, 0);
    root.add(door);

    const cabinGeo = new THREE.BoxGeometry(width * 0.82, 0.5, length * 0.52);
    const cabin = new THREE.Mesh(cabinGeo, MAT_GLASS);
    cabin.position.set(0, wheelY + 0.65, -0.1);
    cabin.castShadow = true;
    root.add(cabin);

    // Flashing Lightbar on roof
    const barGeo = new THREE.BoxGeometry(width * 0.6, 0.12, 0.22);
    const lightBarL = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 3.0 }));
    lightBarL.position.set(-0.25, wheelY + 0.95, -0.1);
    const lightBarR = new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 3.0 }));
    lightBarR.position.set(0.25, wheelY + 0.95, -0.1);
    root.add(lightBarL, lightBarR);
    policeLights.push(lightBarL, lightBarR);

    // Taillights
    const tLightGeo = new THREE.BoxGeometry(0.3, 0.12, 0.05);
    const tL = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tL.position.set(-width * 0.36, wheelY + 0.3, -length * 0.5 - 0.01);
    const tR = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tR.position.set(width * 0.36, wheelY + 0.3, -length * 0.5 - 0.01);
    root.add(tL, tR);
    brakeLights.push(tL, tR);

    // Wheels
    const wFL = createWheel(wheelY, 0.26);
    wFL.position.set(-0.9, wheelY, 1.35);
    const wFR = createWheel(wheelY, 0.26);
    wFR.position.set(0.9, wheelY, 1.35);
    const wRL = createWheel(wheelY, 0.26);
    wRL.position.set(-0.9, wheelY, -1.35);
    const wRR = createWheel(wheelY, 0.26);
    wRR.position.set(0.9, wheelY, -1.35);
    root.add(wFL, wFR, wRL, wRR);
    wheels.push(wFL, wFR, wRL, wRR);

  } else {
    // --- Standard Sedan / Sport Coupe ---
    const width = 1.85;
    const length = 4.1;
    const wheelY = 0.34;

    const bodyGeo = new THREE.BoxGeometry(width, 0.46, length);
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.position.set(0, wheelY + 0.23, 0);
    body.castShadow = true;
    root.add(body);

    const cabinGeo = new THREE.BoxGeometry(width * 0.82, 0.48, length * 0.5);
    const cabin = new THREE.Mesh(cabinGeo, MAT_GLASS);
    cabin.position.set(0, wheelY + 0.62, -0.1);
    cabin.castShadow = true;
    root.add(cabin);

    // Taillights
    const tLightGeo = new THREE.BoxGeometry(0.32, 0.12, 0.05);
    const tL = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tL.position.set(-width * 0.36, wheelY + 0.3, -length * 0.5 - 0.01);
    const tR = new THREE.Mesh(tLightGeo, MAT_TAILLIGHT_ON);
    tR.position.set(width * 0.36, wheelY + 0.3, -length * 0.5 - 0.01);
    root.add(tL, tR);
    brakeLights.push(tL, tR);

    // Headlights
    const hL = new THREE.Mesh(tLightGeo, MAT_HEADLIGHT_ON);
    hL.position.set(-width * 0.36, wheelY + 0.28, length * 0.5 + 0.01);
    const hR = new THREE.Mesh(tLightGeo, MAT_HEADLIGHT_ON);
    hR.position.set(width * 0.36, wheelY + 0.28, length * 0.5 + 0.01);
    root.add(hL, hR);

    // Wheels
    const wFL = createWheel(wheelY, 0.25);
    wFL.position.set(-0.88, wheelY, 1.3);
    const wFR = createWheel(wheelY, 0.25);
    wFR.position.set(0.88, wheelY, 1.3);
    const wRL = createWheel(wheelY, 0.25);
    wRL.position.set(-0.88, wheelY, -1.3);
    const wRR = createWheel(wheelY, 0.25);
    wRR.position.set(0.88, wheelY, -1.3);
    root.add(wFL, wFR, wRL, wRR);
    wheels.push(wFL, wFR, wRL, wRR);
  }

  return { root, wheels, brakeLights, policeLights };
}

// -------------------------------------------------------------
// ENVIRONMENT PROPS (Trees, Guardrails, Streetlights, Billboards)
// -------------------------------------------------------------

const MAT_PINE_LEAF = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 });
const MAT_OAK_LEAF = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
const MAT_WOOD_TRUNK = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
const MAT_CACTUS = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.8 });

/**
 * Creates a stylized Pine tree
 */
export function createPineTree(): THREE.Group {
  const tree = new THREE.Group();

  // Trunk
  const trunkGeo = new THREE.CylinderGeometry(0.3, 0.45, 3.5, 6);
  const trunk = new THREE.Mesh(trunkGeo, MAT_WOOD_TRUNK);
  trunk.position.y = 1.75;
  trunk.castShadow = true;
  tree.add(trunk);

  // Foliage cones
  const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.4, 3.5, 6), MAT_PINE_LEAF);
  c1.position.y = 4.2;
  c1.castShadow = true;

  const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.8, 3.0, 6), MAT_PINE_LEAF);
  c2.position.y = 6.2;
  c2.castShadow = true;

  const c3 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.4, 6), MAT_PINE_LEAF);
  c3.position.y = 8.0;
  c3.castShadow = true;

  tree.add(c1, c2, c3);
  return tree;
}

/**
 * Creates a stylized Broadleaf / Oak tree
 */
export function createOakTree(): THREE.Group {
  const tree = new THREE.Group();

  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 3.0, 6);
  const trunk = new THREE.Mesh(trunkGeo, MAT_WOOD_TRUNK);
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  tree.add(trunk);

  const crownGeo = new THREE.DodecahedronGeometry(2.6, 1);
  const crown = new THREE.Mesh(crownGeo, MAT_OAK_LEAF);
  crown.position.y = 4.8;
  crown.castShadow = true;
  tree.add(crown);

  return tree;
}

/**
 * Creates a Giant Saguaro Cactus for Desert biomes
 */
export function createCactus(): THREE.Group {
  const cactus = new THREE.Group();

  const mainStem = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 5.0, 8), MAT_CACTUS);
  mainStem.position.y = 2.5;
  mainStem.castShadow = true;
  cactus.add(mainStem);

  // Left arm
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.2, 6), MAT_CACTUS);
  armL.position.set(-0.8, 3.2, 0);
  armL.castShadow = true;
  cactus.add(armL);

  // Right arm
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 2.5, 6), MAT_CACTUS);
  armR.position.set(0.8, 3.8, 0);
  armR.castShadow = true;
  cactus.add(armR);

  return cactus;
}

/**
 * Creates Modern Highway LED Streetlamp
 */
export function createStreetLamp(): { group: THREE.Group; lightMesh: THREE.Mesh } {
  const group = new THREE.Group();

  const poleGeo = new THREE.CylinderGeometry(0.12, 0.16, 7.5, 8);
  const pole = new THREE.Mesh(poleGeo, MAT_RUBBER);
  pole.position.y = 3.75;
  pole.castShadow = true;
  group.add(pole);

  // Curved arm
  const armGeo = new THREE.BoxGeometry(2.4, 0.14, 0.14);
  const arm = new THREE.Mesh(armGeo, MAT_RUBBER);
  arm.position.set(1.1, 7.4, 0);
  group.add(arm);

  // Emissive LED lamp head
  const lampHeadGeo = new THREE.BoxGeometry(0.8, 0.12, 0.35);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xffedd5, emissiveIntensity: 2.5 });
  const lightMesh = new THREE.Mesh(lampHeadGeo, lampMat);
  lightMesh.position.set(2.0, 7.3, 0);
  group.add(lightMesh);

  return { group, lightMesh };
}

/**
 * Creates Overhead Highway Directional Gantry Sign
 */
export function createHighwayGantry(text1: string, text2: string): THREE.Group {
  const gantry = new THREE.Group();

  const postHeight = 8.5;
  const spanWidth = 24.0;

  // Left & Right steel pillars
  const pillarGeo = new THREE.BoxGeometry(0.5, postHeight, 0.5);
  const pL = new THREE.Mesh(pillarGeo, MAT_RUBBER);
  pL.position.set(-spanWidth / 2, postHeight / 2, 0);
  const pR = new THREE.Mesh(pillarGeo, MAT_RUBBER);
  pR.position.set(spanWidth / 2, postHeight / 2, 0);

  // Cross truss beam
  const trussGeo = new THREE.BoxGeometry(spanWidth, 0.8, 0.8);
  const truss = new THREE.Mesh(trussGeo, MAT_RUBBER);
  truss.position.set(0, postHeight - 0.4, 0);

  gantry.add(pL, pR, truss);

  // Green Highway Sign Boards
  const signMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.4 });
  const signGeo = new THREE.BoxGeometry(8.5, 3.2, 0.2);

  const sign1 = new THREE.Mesh(signGeo, signMat);
  sign1.position.set(-4.5, postHeight - 0.8, 0.4);

  const sign2 = new THREE.Mesh(signGeo, signMat);
  sign2.position.set(4.5, postHeight - 0.8, 0.4);

  // Canvas texture for Sign 1 Text
  const canvas1 = document.createElement('canvas');
  canvas1.width = 512;
  canvas1.height = 256;
  const ctx1 = canvas1.getContext('2d');
  if (ctx1) {
    ctx1.fillStyle = '#15803d';
    ctx1.fillRect(0, 0, 512, 256);
    ctx1.strokeStyle = '#ffffff';
    ctx1.lineWidth = 12;
    ctx1.strokeRect(10, 10, 492, 236);
    ctx1.fillStyle = '#ffffff';
    ctx1.font = 'bold 44px sans-serif';
    ctx1.textAlign = 'center';
    ctx1.fillText(text1, 256, 110);
    ctx1.font = '32px sans-serif';
    ctx1.fillText('EXIT 1/2 MILE  ➜', 256, 180);
  }
  const textTexture1 = new THREE.CanvasTexture(canvas1);
  const faceMat1 = new THREE.MeshBasicMaterial({ map: textTexture1 });
  const faceGeo = new THREE.PlaneGeometry(8.3, 3.0);
  const faceMesh1 = new THREE.Mesh(faceGeo, faceMat1);
  faceMesh1.position.set(-4.5, postHeight - 0.8, 0.51);

  // Canvas texture for Sign 2 Text
  const canvas2 = document.createElement('canvas');
  canvas2.width = 512;
  canvas2.height = 256;
  const ctx2 = canvas2.getContext('2d');
  if (ctx2) {
    ctx2.fillStyle = '#1e3a8a';
    ctx2.fillRect(0, 0, 512, 256);
    ctx2.strokeStyle = '#ffffff';
    ctx2.lineWidth = 12;
    ctx2.strokeRect(10, 10, 492, 236);
    ctx2.fillStyle = '#ffffff';
    ctx2.font = 'bold 44px sans-serif';
    ctx2.textAlign = 'center';
    ctx2.fillText(text2, 256, 110);
    ctx2.font = '32px sans-serif';
    ctx2.fillText('↑ STRAIGHT AHEAD', 256, 180);
  }
  const textTexture2 = new THREE.CanvasTexture(canvas2);
  const faceMat2 = new THREE.MeshBasicMaterial({ map: textTexture2 });
  const faceMesh2 = new THREE.Mesh(faceGeo, faceMat2);
  faceMesh2.position.set(4.5, postHeight - 0.8, 0.51);

  gantry.add(sign1, sign2, faceMesh1, faceMesh2);

  return gantry;
}

/**
 * Creates Roadside Billboard
 */
export function createBillboard(brandText: string, slogan: string, isLeft: boolean): THREE.Group {
  const billboard = new THREE.Group();

  // Support posts
  const postGeo = new THREE.CylinderGeometry(0.3, 0.3, 8.0, 8);
  const post = new THREE.Mesh(postGeo, MAT_RUBBER);
  post.position.y = 4.0;
  billboard.add(post);

  // Billboard Board
  const boardGeo = new THREE.BoxGeometry(10.0, 5.0, 0.3);
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const board = new THREE.Mesh(boardGeo, boardMat);
  board.position.y = 7.5;
  billboard.add(board);

  // Poster Canvas
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#f97316');
    grad.addColorStop(1, '#ec4899');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(brandText, 256, 115);

    ctx.font = '28px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(slogan, 256, 185);
  }
  const texture = new THREE.CanvasTexture(canvas);
  const posterMat = new THREE.MeshBasicMaterial({ map: texture });
  const posterGeo = new THREE.PlaneGeometry(9.6, 4.6);
  const poster = new THREE.Mesh(posterGeo, posterMat);
  poster.position.set(0, 7.5, isLeft ? 0.16 : -0.16);
  if (!isLeft) poster.rotation.y = Math.PI;
  billboard.add(poster);

  return billboard;
}
