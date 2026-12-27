import * as THREE from 'three';
import { VehicleConfig } from '../types';

export interface BuiltVehicle {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  steeringWheels: THREE.Mesh[];
  headlights: THREE.Mesh[];
  headlightLights: THREE.SpotLight[];
  taillights: THREE.Mesh[];
  bodyMaterials: THREE.MeshStandardMaterial[];
  specialAnimations?: (time: number, speedRatio: number, steer: number, isBraking: boolean) => void;
}

// Shared common high-quality materials cache
const createWheelMaterial = () => {
  return new THREE.MeshStandardMaterial({
    color: 0x1a1a1a,
    roughness: 0.85,
    metalness: 0.1,
  });
};

const createRimMaterial = (isGold = false) => {
  return new THREE.MeshStandardMaterial({
    color: isGold ? 0xd4af37 : 0xe5e7eb,
    metalness: 0.9,
    roughness: 0.2,
  });
};

const createGlassMaterial = (tint = 0x112233) => {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    metalness: 0.1,
    roughness: 0.1,
    transmission: 0.7,
    transparent: true,
    opacity: 0.8,
  });
};

const createChromeMaterial = () => {
  return new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.95,
    roughness: 0.1,
  });
};

const createEmissiveMaterial = (color: number, intensity = 2) => {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.2,
  });
};

export function build3DVehicle(config: VehicleConfig, customColorHex?: string): BuiltVehicle {
  const group = new THREE.Group();
  group.name = config.id;

  const hexColor = customColorHex || config.defaultColor;
  const colorPreset = config.availableColors.find(c => c.hex.toLowerCase() === hexColor.toLowerCase());
  const roughness = colorPreset?.roughness ?? 0.2;
  const metalness = colorPreset?.metalness ?? 0.8;

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(hexColor),
    roughness,
    metalness,
  });

  const wheels: THREE.Mesh[] = [];
  const steeringWheels: THREE.Mesh[] = [];
  const headlights: THREE.Mesh[] = [];
  const headlightLights: THREE.SpotLight[] = [];
  const taillights: THREE.Mesh[] = [];
  const bodyMaterials: THREE.MeshStandardMaterial[] = [bodyMaterial];

  let specialAnim: BuiltVehicle['specialAnimations'];

  // Helper to build a wheel assembly
  const createWheelMesh = (radius = 0.38, width = 0.26, rimGold = false) => {
    const wheelGroup = new THREE.Group();
    const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, createWheelMaterial());
    tireMesh.castShadow = true;
    tireMesh.receiveShadow = true;

    // Rim
    const rimGeo = new THREE.CylinderGeometry(radius * 0.65, radius * 0.65, width + 0.01, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, createRimMaterial(rimGold));
    tireMesh.add(rimMesh);

    // Spokes / Lug nuts
    const capGeo = new THREE.CylinderGeometry(radius * 0.25, radius * 0.25, width + 0.02, 8);
    capGeo.rotateZ(Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, createChromeMaterial());
    tireMesh.add(capMesh);

    return tireMesh;
  };

  // Build specific geometry based on vehicle category/id
  switch (config.id) {
    case 'gt_sedan': {
      // Sleek Modern Grand Tourer
      // Main Body Lower
      const bodyLowerGeo = new THREE.BoxGeometry(1.85, 0.55, 4.6);
      const bodyLower = new THREE.Mesh(bodyLowerGeo, bodyMaterial);
      bodyLower.position.y = 0.5;
      bodyLower.castShadow = true;
      group.add(bodyLower);

      // Hood slope
      const hoodGeo = new THREE.BoxGeometry(1.75, 0.25, 1.4);
      const hood = new THREE.Mesh(hoodGeo, bodyMaterial);
      hood.position.set(0, 0.72, 1.2);
      hood.rotation.x = 0.08;
      hood.castShadow = true;
      group.add(hood);

      // Cabin / Roof
      const cabinGeo = new THREE.BoxGeometry(1.5, 0.6, 2.2);
      const cabin = new THREE.Mesh(cabinGeo, createGlassMaterial());
      cabin.position.set(0, 1.05, -0.2);
      cabin.castShadow = true;
      group.add(cabin);

      // Roof shell
      const roofGeo = new THREE.BoxGeometry(1.4, 0.06, 1.8);
      const roof = new THREE.Mesh(roofGeo, bodyMaterial);
      roof.position.set(0, 1.36, -0.25);
      group.add(roof);

      // Front bumper & grille
      const grilleGeo = new THREE.BoxGeometry(1.5, 0.35, 0.2);
      const grille = new THREE.Mesh(grilleGeo, createChromeMaterial());
      grille.position.set(0, 0.45, 2.3);
      group.add(grille);

      // Wheels
      const wFL = createWheelMesh(0.36, 0.25);
      wFL.position.set(0.95, 0.36, 1.4);
      const wFR = createWheelMesh(0.36, 0.25);
      wFR.position.set(-0.95, 0.36, 1.4);
      const wRL = createWheelMesh(0.36, 0.28);
      wRL.position.set(0.95, 0.36, -1.4);
      const wRR = createWheelMesh(0.36, 0.28);
      wRR.position.set(-0.95, 0.36, -1.4);

      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Headlights
      const hlGeo = new THREE.BoxGeometry(0.35, 0.12, 0.1);
      const hlMat = createEmissiveMaterial(0xffffff, 3);
      const hlL = new THREE.Mesh(hlGeo, hlMat);
      hlL.position.set(0.7, 0.65, 2.3);
      const hlR = new THREE.Mesh(hlGeo, hlMat);
      hlR.position.set(-0.7, 0.65, 2.3);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Taillights LED bar
      const tlGeo = new THREE.BoxGeometry(1.6, 0.08, 0.1);
      const tlMat = createEmissiveMaterial(0xff1122, 2.5);
      const tl = new THREE.Mesh(tlGeo, tlMat);
      tl.position.set(0, 0.72, -2.31);
      group.add(tl);
      taillights.push(tl);
      break;
    }

    case 'f1_racer': {
      // Formula 1 Racer
      // Narrow central monocoque tub
      const monocoqueGeo = new THREE.BoxGeometry(0.75, 0.45, 4.4);
      const monocoque = new THREE.Mesh(monocoqueGeo, bodyMaterial);
      monocoque.position.y = 0.38;
      monocoque.castShadow = true;
      group.add(monocoque);

      // Nose cone
      const noseGeo = new THREE.ConeGeometry(0.38, 1.4, 8);
      noseGeo.rotateX(Math.PI / 2);
      const nose = new THREE.Mesh(noseGeo, bodyMaterial);
      nose.position.set(0, 0.32, 2.5);
      group.add(nose);

      // Front Wing Assembly
      const fWingGeo = new THREE.BoxGeometry(1.9, 0.06, 0.45);
      const fWing = new THREE.Mesh(fWingGeo, createRimMaterial());
      fWing.position.set(0, 0.22, 2.8);
      fWing.castShadow = true;
      group.add(fWing);

      // Side endplates
      const endplateGeo = new THREE.BoxGeometry(0.04, 0.2, 0.48);
      const epL = new THREE.Mesh(endplateGeo, bodyMaterial);
      epL.position.set(0.95, 0.26, 2.8);
      const epR = new THREE.Mesh(endplateGeo, bodyMaterial);
      epR.position.set(-0.95, 0.26, 2.8);
      group.add(epL, epR);

      // Sidepods
      const sidepodGeo = new THREE.BoxGeometry(0.45, 0.4, 1.8);
      const spL = new THREE.Mesh(sidepodGeo, bodyMaterial);
      spL.position.set(0.65, 0.38, -0.2);
      const spR = new THREE.Mesh(sidepodGeo, bodyMaterial);
      spR.position.set(-0.65, 0.38, -0.2);
      group.add(spL, spR);

      // Halo Safety Ring
      const haloTorus = new THREE.TorusGeometry(0.28, 0.04, 8, 16, Math.PI);
      haloTorus.rotateX(-Math.PI / 2);
      const haloMat = createChromeMaterial();
      const halo = new THREE.Mesh(haloTorus, haloMat);
      halo.position.set(0, 0.76, 0.15);
      group.add(halo);

      // Rear Wing Double Deck
      const rWingMain = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.4), bodyMaterial);
      rWingMain.position.set(0, 0.95, -2.1);
      rWingMain.castShadow = true;
      const rWingFlap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 0.3), createRimMaterial());
      rWingFlap.position.set(0, 1.06, -2.05);
      rWingFlap.rotation.x = -0.25;
      group.add(rWingMain, rWingFlap);

      // Exposed suspension arms
      const armGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.6);
      armGeo.rotateZ(Math.PI / 2.8);
      const armFL = new THREE.Mesh(armGeo, createChromeMaterial());
      armFL.position.set(0.6, 0.35, 1.4);
      const armFR = new THREE.Mesh(armGeo, createChromeMaterial());
      armFR.position.set(-0.6, 0.35, 1.4);
      group.add(armFL, armFR);

      // Wide slicks
      const wFL = createWheelMesh(0.35, 0.32);
      wFL.position.set(0.98, 0.35, 1.4);
      const wFR = createWheelMesh(0.35, 0.32);
      wFR.position.set(-0.98, 0.35, 1.4);
      const wRL = createWheelMesh(0.38, 0.45);
      wRL.position.set(1.02, 0.38, -1.5);
      const wRR = createWheelMesh(0.38, 0.45);
      wRR.position.set(-1.02, 0.38, -1.5);

      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Rain / DRS beacon taillight
      const f1RearLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.14, 0.08),
        createEmissiveMaterial(0xff0000, 4)
      );
      f1RearLight.position.set(0, 0.35, -2.25);
      group.add(f1RearLight);
      taillights.push(f1RearLight);

      // Small nose optical sensors
      const noseL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.05), createEmissiveMaterial(0xffffff, 2));
      noseL.position.set(0.15, 0.28, 2.7);
      const noseR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.05), createEmissiveMaterial(0xffffff, 2));
      noseR.position.set(-0.15, 0.28, 2.7);
      group.add(noseL, noseR);
      headlights.push(noseL, noseR);
      break;
    }

    case 'cruiser_moto': {
      // V-Twin Cruiser Motorcycle
      const motoPivot = new THREE.Group();
      motoPivot.name = 'motoPivot';

      // Motorcycle Frame
      const frameGeo = new THREE.BoxGeometry(0.24, 0.45, 1.5);
      const frame = new THREE.Mesh(frameGeo, bodyMaterial);
      frame.position.set(0, 0.55, 0);
      frame.castShadow = true;
      motoPivot.add(frame);

      // Teardrop fuel tank
      const tankGeo = new THREE.SphereGeometry(0.28, 16, 16);
      tankGeo.scale(0.8, 0.65, 1.4);
      const tank = new THREE.Mesh(tankGeo, bodyMaterial);
      tank.position.set(0, 0.85, 0.25);
      tank.castShadow = true;
      motoPivot.add(tank);

      // V-Twin Chrome Engine Cylinder Heads
      const cylGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.35, 12);
      const cyl1 = new THREE.Mesh(cylGeo, createChromeMaterial());
      cyl1.position.set(0, 0.52, 0.15);
      cyl1.rotation.x = 0.45;
      const cyl2 = new THREE.Mesh(cylGeo, createChromeMaterial());
      cyl2.position.set(0, 0.52, -0.15);
      cyl2.rotation.x = -0.45;
      motoPivot.add(cyl1, cyl2);

      // Dual Chrome Exhaust Pipes
      const pipeGeo = new THREE.CylinderGeometry(0.04, 0.04, 1.6, 12);
      pipeGeo.rotateX(Math.PI / 2);
      const pipe1 = new THREE.Mesh(pipeGeo, createChromeMaterial());
      pipe1.position.set(0.18, 0.38, -0.3);
      const pipe2 = new THREE.Mesh(pipeGeo, createChromeMaterial());
      pipe2.position.set(0.18, 0.28, -0.35);
      motoPivot.add(pipe1, pipe2);

      // Handlebars
      const barGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.75, 12);
      barGeo.rotateZ(Math.PI / 2);
      const bar = new THREE.Mesh(barGeo, createChromeMaterial());
      bar.position.set(0, 1.05, 0.6);
      motoPivot.add(bar);

      // Leather Seat
      const seatGeo = new THREE.BoxGeometry(0.28, 0.1, 0.45);
      const seat = new THREE.Mesh(seatGeo, createWheelMaterial());
      seat.position.set(0, 0.72, -0.28);
      motoPivot.add(seat);

      // Front & Rear Wheels
      const wF = createWheelMesh(0.35, 0.12, true);
      wF.position.set(0, 0.35, 0.95);
      const wR = createWheelMesh(0.34, 0.18, true);
      wR.position.set(0, 0.34, -0.85);

      motoPivot.add(wF, wR);
      wheels.push(wF, wR);
      steeringWheels.push(wF);

      // Front Big Round Chrome Headlight
      const hlBigGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 16);
      hlBigGeo.rotateX(Math.PI / 2);
      const hlBig = new THREE.Mesh(hlBigGeo, createEmissiveMaterial(0xfff5ea, 3));
      hlBig.position.set(0, 0.88, 0.75);
      motoPivot.add(hlBig);
      headlights.push(hlBig);

      // Rear bullet taillight
      const tlMini = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), createEmissiveMaterial(0xff0000, 3));
      tlMini.position.set(0, 0.65, -1.05);
      motoPivot.add(tlMini);
      taillights.push(tlMini);

      group.add(motoPivot);

      // Leaning physics animation
      specialAnim = (_time, _speed, steer) => {
        motoPivot.rotation.z = -steer * 0.32;
      };
      break;
    }

    case 'superbike_racer': {
      // High performance Supersport Racing Bike
      const bikePivot = new THREE.Group();
      bikePivot.name = 'bikePivot';

      // Sharp Carbon Fairings
      const fairingGeo = new THREE.ConeGeometry(0.3, 1.4, 6);
      fairingGeo.rotateX(Math.PI / 2);
      const fairing = new THREE.Mesh(fairingGeo, bodyMaterial);
      fairing.position.set(0, 0.65, 0.2);
      fairing.scale.set(0.8, 1, 1.2);
      fairing.castShadow = true;
      bikePivot.add(fairing);

      // Upswept Tail Section
      const tailGeo = new THREE.BoxGeometry(0.25, 0.2, 0.7);
      const tail = new THREE.Mesh(tailGeo, bodyMaterial);
      tail.position.set(0, 0.78, -0.5);
      tail.rotation.x = 0.2;
      bikePivot.add(tail);

      // High-mount titanium exhaust
      const exhGeo = new THREE.CylinderGeometry(0.035, 0.05, 0.7, 12);
      exhGeo.rotateX(Math.PI / 2.3);
      const exh = new THREE.Mesh(exhGeo, createRimMaterial(true));
      exh.position.set(0.14, 0.6, -0.6);
      bikePivot.add(exh);

      // Aero Winglets
      const wingletGeo = new THREE.BoxGeometry(0.7, 0.03, 0.15);
      const winglets = new THREE.Mesh(wingletGeo, createRimMaterial());
      winglets.position.set(0, 0.72, 0.65);
      bikePivot.add(winglets);

      // Wheels
      const wF = createWheelMesh(0.32, 0.11, false);
      wF.position.set(0, 0.32, 0.85);
      const wR = createWheelMesh(0.33, 0.16, false);
      wR.position.set(0, 0.33, -0.75);
      bikePivot.add(wF, wR);
      wheels.push(wF, wR);
      steeringWheels.push(wF);

      // Dual Slit LED Eyes
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.08), createEmissiveMaterial(0x88ddff, 3));
      eyeL.position.set(0.12, 0.75, 0.82);
      const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.08), createEmissiveMaterial(0x88ddff, 3));
      eyeR.position.set(-0.12, 0.75, 0.82);
      bikePivot.add(eyeL, eyeR);
      headlights.push(eyeL, eyeR);

      // Sleek Rear LED
      const tlBike = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.04), createEmissiveMaterial(0xff0022, 3));
      tlBike.position.set(0, 0.84, -0.85);
      bikePivot.add(tlBike);
      taillights.push(tlBike);

      group.add(bikePivot);

      specialAnim = (_time, _speed, steer) => {
        bikePivot.rotation.z = -steer * 0.42; // Aggressive race lean!
      };
      break;
    }

    case 'funny_chevy': {
      // '57 Classic Hot Rod with Supercharger Blower!
      const bodyLowerGeo = new THREE.BoxGeometry(1.95, 0.6, 4.8);
      const bodyLower = new THREE.Mesh(bodyLowerGeo, bodyMaterial);
      bodyLower.position.y = 0.55;
      bodyLower.castShadow = true;
      group.add(bodyLower);

      // Curved vintage tailfins
      const finGeo = new THREE.BoxGeometry(0.1, 0.35, 1.2);
      const finL = new THREE.Mesh(finGeo, createChromeMaterial());
      finL.position.set(0.92, 0.8, -1.8);
      const finR = new THREE.Mesh(finGeo, createChromeMaterial());
      finR.position.set(-0.92, 0.8, -1.8);
      group.add(finL, finR);

      // Vintage Cabin
      const cabinGeo = new THREE.BoxGeometry(1.6, 0.6, 2.0);
      const cabin = new THREE.Mesh(cabinGeo, createGlassMaterial());
      cabin.position.set(0, 1.1, -0.3);
      cabin.castShadow = true;
      group.add(cabin);

      // Roof
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.8), bodyMaterial);
      roof.position.set(0, 1.4, -0.3);
      group.add(roof);

      // *** Giant Exposed Blower Supercharger on Hood! ***
      const blowerGroup = new THREE.Group();
      blowerGroup.position.set(0, 0.95, 1.1);

      // Blower Main Body
      const blowerBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.6), createChromeMaterial());
      blowerGroup.add(blowerBase);

      // Triple Butterfly Red Scoop
      const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.25, 0.5), createChromeMaterial());
      scoop.position.set(0, 0.25, 0.05);
      const butterfly1 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), createEmissiveMaterial(0xff1100, 1.5));
      butterfly1.position.set(0.2, 0.25, 0.31);
      const butterfly2 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), createEmissiveMaterial(0xff1100, 1.5));
      butterfly2.position.set(0, 0.25, 0.31);
      const butterfly3 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), createEmissiveMaterial(0xff1100, 1.5));
      butterfly3.position.set(-0.2, 0.25, 0.31);
      blowerGroup.add(scoop, butterfly1, butterfly2, butterfly3);

      // Front Spinning Pulley & Belt
      const pulleyWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), createRimMaterial(true));
      pulleyWheel.rotateX(Math.PI / 2);
      pulleyWheel.position.set(0, 0, 0.35);
      blowerGroup.add(pulleyWheel);

      group.add(blowerGroup);

      // Chrome Front Grille & Bumper
      const grill = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.38, 0.2), createChromeMaterial());
      grill.position.set(0, 0.5, 2.4);
      group.add(grill);

      // Wheels (Skinnies up front, giant drag slicks in back)
      const wFL = createWheelMesh(0.34, 0.22, true);
      wFL.position.set(0.98, 0.34, 1.4);
      const wFR = createWheelMesh(0.34, 0.22, true);
      wFR.position.set(-0.98, 0.34, 1.4);
      const wRL = createWheelMesh(0.44, 0.45, true);
      wRL.position.set(1.05, 0.44, -1.4);
      const wRR = createWheelMesh(0.44, 0.45, true);
      wRR.position.set(-1.05, 0.44, -1.4);

      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Classic Round Headlights
      const hlL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), createEmissiveMaterial(0xfffaed, 3));
      hlL.rotateX(Math.PI / 2);
      hlL.position.set(0.72, 0.65, 2.42);
      const hlR = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), createEmissiveMaterial(0xfffaed, 3));
      hlR.rotateX(Math.PI / 2);
      hlR.position.set(-0.72, 0.65, 2.42);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Classic Bullet Tail Lights
      const tlL = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 12), createEmissiveMaterial(0xff0011, 2.5));
      tlL.rotateX(-Math.PI / 2);
      tlL.position.set(0.85, 0.72, -2.42);
      const tlR = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 12), createEmissiveMaterial(0xff0011, 2.5));
      tlR.rotateX(-Math.PI / 2);
      tlR.position.set(-0.85, 0.72, -2.42);
      group.add(tlL, tlR);
      taillights.push(tlL, tlR);

      // Animation for blower pulley spin
      specialAnim = (time, speedRatio) => {
        pulleyWheel.rotation.z = time * (10 + speedRatio * 40);
      };
      break;
    }

    case 'auto_rickshaw': {
      // 3-Wheeled Auto Rickshaw (Tuk-Tuk)
      // Lower green/yellow body tub
      const tubGeo = new THREE.BoxGeometry(1.25, 0.5, 2.5);
      const tub = new THREE.Mesh(tubGeo, bodyMaterial);
      tub.position.set(0, 0.5, 0);
      tub.castShadow = true;
      group.add(tub);

      // Distinct Canopy Roof (Yellow fabric top)
      const roofGeo = new THREE.BoxGeometry(1.2, 0.1, 2.2);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 });
      const rickshawRoof = new THREE.Mesh(roofGeo, roofMat);
      rickshawRoof.position.set(0, 1.6, 0);
      group.add(rickshawRoof);

      // Roof support pillars
      const pillarGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.8);
      const pFL = new THREE.Mesh(pillarGeo, createChromeMaterial());
      pFL.position.set(0.55, 1.15, 0.9);
      const pFR = new THREE.Mesh(pillarGeo, createChromeMaterial());
      pFR.position.set(-0.55, 1.15, 0.9);
      const pRL = new THREE.Mesh(pillarGeo, createChromeMaterial());
      pRL.position.set(0.55, 1.15, -0.9);
      const pRR = new THREE.Mesh(pillarGeo, createChromeMaterial());
      pRR.position.set(-0.55, 1.15, -0.9);
      group.add(pFL, pFR, pRL, pRR);

      // Front Windshield
      const wsGeo = new THREE.BoxGeometry(1.1, 0.6, 0.05);
      const ws = new THREE.Mesh(wsGeo, createGlassMaterial());
      ws.position.set(0, 1.15, 0.95);
      group.add(ws);

      // Handlebar & Console
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6), createChromeMaterial());
      handle.rotateZ(Math.PI / 2);
      handle.position.set(0, 0.9, 0.6);
      group.add(handle);

      // 3 Wheels Setup: 1 Front Center Wheel, 2 Rear Wheels
      const wFront = createWheelMesh(0.28, 0.14);
      wFront.position.set(0, 0.28, 1.15);

      const wRL = createWheelMesh(0.28, 0.16);
      wRL.position.set(0.68, 0.28, -0.85);
      const wRR = createWheelMesh(0.28, 0.16);
      wRR.position.set(-0.68, 0.28, -0.85);

      group.add(wFront, wRL, wRR);
      wheels.push(wFront, wRL, wRR);
      steeringWheels.push(wFront);

      // Single Center Front Vintage Round Lamp
      const hlTuk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16), createEmissiveMaterial(0xfffae0, 3));
      hlTuk.rotateX(Math.PI / 2);
      hlTuk.position.set(0, 0.72, 1.3);
      group.add(hlTuk);
      headlights.push(hlTuk);

      // Rear indicator lamps
      const tlTukL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), createEmissiveMaterial(0xff2200, 2.5));
      tlTukL.position.set(0.5, 0.6, -1.26);
      const tlTukR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.05), createEmissiveMaterial(0xff2200, 2.5));
      tlTukR.position.set(-0.5, 0.6, -1.26);
      group.add(tlTukL, tlTukR);
      taillights.push(tlTukL, tlTukR);
      break;
    }

    case 'scenic_bus': {
      // Long Luxury Highway Coach / Bus
      // Main Bus Body
      const busGeo = new THREE.BoxGeometry(2.4, 2.6, 11.2);
      const busBody = new THREE.Mesh(busGeo, bodyMaterial);
      busBody.position.y = 1.65;
      busBody.castShadow = true;
      group.add(busBody);

      // Panoramic tinted window strips along both sides
      const winGeo = new THREE.BoxGeometry(2.44, 0.9, 9.8);
      const win = new THREE.Mesh(winGeo, createGlassMaterial(0x0f172a));
      win.position.set(0, 2.0, 0);
      group.add(win);

      // Front panoramic windshield
      const fWinGeo = new THREE.BoxGeometry(2.2, 1.2, 0.2);
      const fWin = new THREE.Mesh(fWinGeo, createGlassMaterial());
      fWin.position.set(0, 1.9, 5.62);
      group.add(fWin);

      // Interior warm lighting strip
      const intLight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 8.5), createEmissiveMaterial(0xffedd5, 1.2));
      intLight.position.set(0, 2.7, 0);
      group.add(intLight);

      // 6 Wheels (1 Front axle, 2 Rear tandem axles)
      const wFL = createWheelMesh(0.48, 0.32);
      wFL.position.set(1.24, 0.48, 4.0);
      const wFR = createWheelMesh(0.48, 0.32);
      wFR.position.set(-1.24, 0.48, 4.0);

      const wRL1 = createWheelMesh(0.48, 0.34);
      wRL1.position.set(1.24, 0.48, -3.2);
      const wRR1 = createWheelMesh(0.48, 0.34);
      wRR1.position.set(-1.24, 0.48, -3.2);

      const wRL2 = createWheelMesh(0.48, 0.34);
      wRL2.position.set(1.24, 0.48, -4.4);
      const wRR2 = createWheelMesh(0.48, 0.34);
      wRR2.position.set(-1.24, 0.48, -4.4);

      group.add(wFL, wFR, wRL1, wRR1, wRL2, wRR2);
      wheels.push(wFL, wFR, wRL1, wRR1, wRL2, wRR2);
      steeringWheels.push(wFL, wFR);

      // Headlights
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlL.position.set(0.85, 0.8, 5.62);
      const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlR.position.set(-0.85, 0.8, 5.62);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Vertical Rear Taillights
      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlL.position.set(0.95, 1.6, -5.62);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.2, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlR.position.set(-0.95, 1.6, -5.62);
      group.add(tlL, tlR);
      taillights.push(tlL, tlR);
      break;
    }

    case 'ambulance': {
      // High-Top Medical Rescue Ambulance
      const ambBodyGeo = new THREE.BoxGeometry(2.1, 1.7, 5.4);
      const ambBody = new THREE.Mesh(ambBodyGeo, bodyMaterial);
      ambBody.position.y = 1.25;
      ambBody.castShadow = true;
      group.add(ambBody);

      // Red Medical Crosses on sides
      const crossMat = createEmissiveMaterial(0xef4444, 2);
      const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.6, 0.2), crossMat);
      cross1.position.set(1.06, 1.4, -0.5);
      const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.6), crossMat);
      cross2.position.set(1.06, 1.4, -0.5);
      group.add(cross1, cross2);

      // Cabin Glass
      const cabWin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.6, 1.4), createGlassMaterial());
      cabWin.position.set(0, 1.5, 1.6);
      group.add(cabWin);

      // Flashing Emergency Lightbar (Red and Blue)
      const barFrame = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.35), createChromeMaterial());
      barFrame.position.set(0, 2.16, 1.4);
      group.add(barFrame);

      const lightRed = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.3), createEmissiveMaterial(0xff0000, 4));
      lightRed.position.set(0.45, 2.2, 1.4);
      const lightBlue = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.3), createEmissiveMaterial(0x0066ff, 4));
      lightBlue.position.set(-0.45, 2.2, 1.4);
      group.add(lightRed, lightBlue);

      // Wheels
      const wFL = createWheelMesh(0.4, 0.26);
      wFL.position.set(1.05, 0.4, 1.7);
      const wFR = createWheelMesh(0.4, 0.26);
      wFR.position.set(-1.05, 0.4, 1.7);
      const wRL = createWheelMesh(0.4, 0.28);
      wRL.position.set(1.05, 0.4, -1.7);
      const wRR = createWheelMesh(0.4, 0.28);
      wRR.position.set(-1.05, 0.4, -1.7);
      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Headlights & Taillights
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlL.position.set(0.75, 0.75, 2.71);
      const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.2, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlR.position.set(-0.75, 0.75, 2.71);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlL.position.set(0.85, 0.9, -2.71);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlR.position.set(-0.85, 0.9, -2.71);
      group.add(tlL, tlR);
      taillights.push(tlL, tlR);

      // Emergency Strobe Flash Animation
      specialAnim = (time) => {
        const strobe = Math.sin(time * 16) > 0;
        (lightRed.material as THREE.MeshStandardMaterial).emissiveIntensity = strobe ? 5 : 0.2;
        (lightBlue.material as THREE.MeshStandardMaterial).emissiveIntensity = !strobe ? 5 : 0.2;
      };
      break;
    }

    case 'heavy_truck': {
      // Big American Semi Truck Prime Mover
      // Main Cab
      const cabGeo = new THREE.BoxGeometry(2.4, 2.2, 3.8);
      const cab = new THREE.Mesh(cabGeo, bodyMaterial);
      cab.position.set(0, 1.8, 0.8);
      cab.castShadow = true;
      group.add(cab);

      // Hood section
      const truckHoodGeo = new THREE.BoxGeometry(2.2, 1.4, 2.2);
      const truckHood = new THREE.Mesh(truckHoodGeo, bodyMaterial);
      truckHood.position.set(0, 1.3, 3.4);
      group.add(truckHood);

      // Giant Chrome Front Grille
      const grilleGeo = new THREE.BoxGeometry(1.9, 1.2, 0.25);
      const grille = new THREE.Mesh(grilleGeo, createChromeMaterial());
      grille.position.set(0, 1.2, 4.52);
      group.add(grille);

      // Dual Vertical Chimney Exhaust Stacks
      const stackGeo = new THREE.CylinderGeometry(0.08, 0.08, 3.2, 16);
      const stackL = new THREE.Mesh(stackGeo, createChromeMaterial());
      stackL.position.set(1.22, 2.4, -0.6);
      const stackR = new THREE.Mesh(stackGeo, createChromeMaterial());
      stackR.position.set(-1.22, 2.4, -0.6);
      group.add(stackL, stackR);

      // Aerodynamic roof sleeper spoiler
      const wingGeo = new THREE.BoxGeometry(2.2, 0.6, 1.6);
      const wing = new THREE.Mesh(wingGeo, bodyMaterial);
      wing.position.set(0, 3.1, 0.2);
      group.add(wing);

      // Rear Chassis Frame & Fifth Wheel Hitch
      const chassisGeo = new THREE.BoxGeometry(1.6, 0.4, 3.2);
      const chassis = new THREE.Mesh(chassisGeo, createWheelMaterial());
      chassis.position.set(0, 0.6, -2.0);
      const hitch = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.15, 16), createChromeMaterial());
      hitch.position.set(0, 0.85, -2.2);
      group.add(chassis, hitch);

      // 6 Wheels (Front single, rear dual tandem)
      const wFL = createWheelMesh(0.52, 0.32);
      wFL.position.set(1.25, 0.52, 3.2);
      const wFR = createWheelMesh(0.52, 0.32);
      wFR.position.set(-1.25, 0.52, 3.2);

      const wRL1 = createWheelMesh(0.52, 0.42);
      wRL1.position.set(1.22, 0.52, -1.5);
      const wRR1 = createWheelMesh(0.52, 0.42);
      wRR1.position.set(-1.22, 0.52, -1.5);

      const wRL2 = createWheelMesh(0.52, 0.42);
      wRL2.position.set(1.22, 0.52, -2.7);
      const wRR2 = createWheelMesh(0.52, 0.42);
      wRR2.position.set(-1.22, 0.52, -2.7);

      group.add(wFL, wFR, wRL1, wRR1, wRL2, wRR2);
      wheels.push(wFL, wFR, wRL1, wRR1, wRL2, wRR2);
      steeringWheels.push(wFL, wFR);

      // Heavy Duty Dual Headlights
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.1), createEmissiveMaterial(0xfffef0, 3));
      hlL.position.set(0.9, 0.9, 4.53);
      const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 0.1), createEmissiveMaterial(0xfffef0, 3));
      hlR.position.set(-0.9, 0.9, 4.53);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Taillights
      const tl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.15, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tl.position.set(0, 0.6, -3.61);
      group.add(tl);
      taillights.push(tl);
      break;
    }

    case 'cyber_hypercar': {
      // Angular Sci-Fi Wedge Hypercar
      const bodyGeo = new THREE.BoxGeometry(2.0, 0.45, 4.6);
      const body = new THREE.Mesh(bodyGeo, bodyMaterial);
      body.position.y = 0.45;
      body.castShadow = true;
      group.add(body);

      // Jet Cockpit Canopy
      const canopyGeo = new THREE.ConeGeometry(0.95, 2.6, 4);
      canopyGeo.rotateX(Math.PI / 2);
      const canopy = new THREE.Mesh(canopyGeo, createGlassMaterial(0x6366f1));
      canopy.position.set(0, 0.85, 0.1);
      canopy.scale.set(0.9, 0.5, 1);
      group.add(canopy);

      // Full Width Laser Headlight Bar
      const laserGeo = new THREE.BoxGeometry(1.9, 0.06, 0.1);
      const laserMat = createEmissiveMaterial(0x818cf8, 4);
      const laserF = new THREE.Mesh(laserGeo, laserMat);
      laserF.position.set(0, 0.52, 2.31);
      group.add(laserF);
      headlights.push(laserF);

      // Full Width Neon Taillight Bar
      const laserR = new THREE.Mesh(laserGeo, createEmissiveMaterial(0xff0055, 4));
      laserR.position.set(0, 0.6, -2.31);
      group.add(laserR);
      taillights.push(laserR);

      // Wheels
      const wFL = createWheelMesh(0.38, 0.3, true);
      wFL.position.set(1.05, 0.38, 1.4);
      const wFR = createWheelMesh(0.38, 0.3, true);
      wFR.position.set(-1.05, 0.38, 1.4);
      const wRL = createWheelMesh(0.4, 0.36, true);
      wRL.position.set(1.05, 0.4, -1.4);
      const wRR = createWheelMesh(0.4, 0.36, true);
      wRR.position.set(-1.05, 0.4, -1.4);
      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);
      break;
    }

    case 'retro_convertible': {
      // '64 Classic Open-Top Roadster
      const bodyGeo = new THREE.BoxGeometry(1.7, 0.5, 4.0);
      const body = new THREE.Mesh(bodyGeo, bodyMaterial);
      body.position.y = 0.48;
      body.castShadow = true;
      group.add(body);

      // Open-air cockpit hole & wood dash
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.8), createWheelMaterial());
      seat.position.set(0, 0.6, -0.3);
      group.add(seat);

      // Retro curved windshield
      const ws = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.35, 0.05), createGlassMaterial());
      ws.position.set(0, 0.85, 0.4);
      ws.rotation.x = -0.25;
      group.add(ws);

      // Chrome Bumpers
      const bumpF = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8), createChromeMaterial());
      bumpF.rotateZ(Math.PI / 2);
      bumpF.position.set(0, 0.42, 2.05);
      const bumpR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8), createChromeMaterial());
      bumpR.rotateZ(Math.PI / 2);
      bumpR.position.set(0, 0.42, -2.05);
      group.add(bumpF, bumpR);

      // Spoke Wheels
      const wFL = createWheelMesh(0.32, 0.18, true);
      wFL.position.set(0.85, 0.32, 1.2);
      const wFR = createWheelMesh(0.32, 0.18, true);
      wFR.position.set(-0.85, 0.32, 1.2);
      const wRL = createWheelMesh(0.32, 0.2, true);
      wRL.position.set(0.85, 0.32, -1.2);
      const wRR = createWheelMesh(0.32, 0.2, true);
      wRR.position.set(-0.85, 0.32, -1.2);
      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Round Headlights
      const hlL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), createEmissiveMaterial(0xfffaea, 3));
      hlL.rotateX(Math.PI / 2);
      hlL.position.set(0.6, 0.58, 2.02);
      const hlR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16), createEmissiveMaterial(0xfffaea, 3));
      hlR.rotateX(Math.PI / 2);
      hlR.position.set(-0.6, 0.58, 2.02);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Round Taillights
      const tlL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), createEmissiveMaterial(0xff0000, 2.5));
      tlL.rotateX(Math.PI / 2);
      tlL.position.set(0.6, 0.58, -2.02);
      const tlR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.05, 12), createEmissiveMaterial(0xff0000, 2.5));
      tlR.rotateX(Math.PI / 2);
      tlR.position.set(-0.6, 0.58, -2.02);
      group.add(tlL, tlR);
      taillights.push(tlL, tlR);
      break;
    }

    case 'safari_4x4':
    default: {
      // Rugged High-Clearance Safari 4x4
      const bodyGeo = new THREE.BoxGeometry(1.95, 0.9, 4.4);
      const body = new THREE.Mesh(bodyGeo, bodyMaterial);
      body.position.y = 0.95;
      body.castShadow = true;
      group.add(body);

      // Roof Safari Rack
      const rackGeo = new THREE.BoxGeometry(1.7, 0.15, 2.4);
      const rack = new THREE.Mesh(rackGeo, createWheelMaterial());
      rack.position.set(0, 1.95, -0.3);
      group.add(rack);

      // 4 Bright Round Roof Spotlights
      [-0.6, -0.2, 0.2, 0.6].forEach(x => {
        const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), createEmissiveMaterial(0xffffff, 3));
        spot.rotateX(Math.PI / 2);
        spot.position.set(x, 2.08, 0.9);
        group.add(spot);
        headlights.push(spot);
      });

      // Cabin Glass
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 2.5), createGlassMaterial());
      glass.position.set(0, 1.5, -0.2);
      group.add(glass);

      // Rear mounted spare tire
      const spare = createWheelMesh(0.42, 0.26);
      spare.position.set(0, 1.1, -2.35);
      group.add(spare);

      // Big Knobby All-Terrain Wheels
      const wFL = createWheelMesh(0.44, 0.32);
      wFL.position.set(1.05, 0.44, 1.3);
      const wFR = createWheelMesh(0.44, 0.32);
      wFR.position.set(-1.05, 0.44, 1.3);
      const wRL = createWheelMesh(0.44, 0.32);
      wRL.position.set(1.05, 0.44, -1.3);
      const wRR = createWheelMesh(0.44, 0.32);
      wRR.position.set(-1.05, 0.44, -1.3);
      group.add(wFL, wFR, wRL, wRR);
      wheels.push(wFL, wFR, wRL, wRR);
      steeringWheels.push(wFL, wFR);

      // Main Headlights
      const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlL.position.set(0.7, 0.95, 2.22);
      const hlR = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, 0.1), createEmissiveMaterial(0xffffff, 3));
      hlR.position.set(-0.7, 0.95, 2.22);
      group.add(hlL, hlR);
      headlights.push(hlL, hlR);

      // Taillights
      const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlL.position.set(0.8, 0.95, -2.22);
      const tlR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.1), createEmissiveMaterial(0xff1122, 2.5));
      tlR.position.set(-0.8, 0.95, -2.22);
      group.add(tlL, tlR);
      taillights.push(tlL, tlR);
      break;
    }
  }

  // Add realistic forward spotlight cones for night driving
  const spotL = new THREE.SpotLight(0xfffae0, 2, 80, Math.PI / 6, 0.3, 1.2);
  spotL.position.set(0.6, 0.8, 2.0);
  const spotTargetL = new THREE.Object3D();
  spotTargetL.position.set(0.6, 0, 40);
  group.add(spotL, spotTargetL);
  spotL.target = spotTargetL;
  headlightLights.push(spotL);

  const spotR = new THREE.SpotLight(0xfffae0, 2, 80, Math.PI / 6, 0.3, 1.2);
  spotR.position.set(-0.6, 0.8, 2.0);
  const spotTargetR = new THREE.Object3D();
  spotTargetR.position.set(-0.6, 0, 40);
  group.add(spotR, spotTargetR);
  spotR.target = spotTargetR;
  headlightLights.push(spotR);

  return {
    group,
    wheels,
    steeringWheels,
    headlights,
    headlightLights,
    taillights,
    bodyMaterials,
    specialAnimations: specialAnim,
  };
}
