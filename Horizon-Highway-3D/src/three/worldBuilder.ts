import * as THREE from 'three';
import { WeatherType, WeatherPreset } from '../types';

export interface WorldRoadSegment {
  group: THREE.Group;
  zIndex: number;
}

export interface TrafficCar {
  group: THREE.Group;
  lane: number;
  speed: number;
  zPos: number;
  color: number;
  wheels: THREE.Mesh[];
}

export class WorldBuilder {
  public scene: THREE.Scene;
  public roadSegments: WorldRoadSegment[] = [];
  public trafficCars: TrafficCar[] = [];
  public particles: THREE.Points | null = null;
  public particleGeometry: THREE.BufferGeometry | null = null;
  public particleMaterial: THREE.PointsMaterial | null = null;

  public cloudsGroup = new THREE.Group();
  public mountainsGroup = new THREE.Group();
  public turbines: THREE.Group[] = [];
  public streetLightSources: THREE.PointLight[] = [];

  private segmentLength = 120;
  private totalSegments = 8;
  private roadWidth = 18; // 4-lane highway with shoulders

  private currentWeather: WeatherType = 'day';

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.initEnvironment();
    this.initRoads();
    this.initMountainsAndFoliage();
    this.initClouds();
    this.initTraffic();
    this.initParticles('none', 0);
  }

  private initEnvironment() {
    this.scene.add(this.cloudsGroup);
    this.scene.add(this.mountainsGroup);
  }

  // Create infinite road segments
  private initRoads() {
    for (let i = 0; i < this.totalSegments; i++) {
      const zIndex = i * this.segmentLength - 60;
      const segment = this.createRoadSegment(zIndex);
      this.scene.add(segment.group);
      this.roadSegments.push(segment);
    }
  }

  private createRoadSegment(z: number): WorldRoadSegment {
    const group = new THREE.Group();
    group.position.z = z;

    // Asphalt Main Deck
    const roadGeo = new THREE.PlaneGeometry(this.roadWidth, this.segmentLength, 2, 8);
    roadGeo.rotateX(-Math.PI / 2);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x22262c,
      roughness: 0.8,
      metalness: 0.15,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // Concrete Shoulders & Curbs
    const curbGeo = new THREE.BoxGeometry(1.2, 0.25, this.segmentLength);
    const curbMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9 });
    const curbL = new THREE.Mesh(curbGeo, curbMat);
    curbL.position.set(-this.roadWidth / 2 - 0.6, 0.1, 0);
    const curbR = new THREE.Mesh(curbGeo, curbMat);
    curbR.position.set(this.roadWidth / 2 + 0.6, 0.1, 0);
    group.add(curbL, curbR);

    // Metal Guardrails
    const railGeo = new THREE.BoxGeometry(0.15, 0.7, this.segmentLength);
    const railMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.3 });
    const railL = new THREE.Mesh(railGeo, railMat);
    railL.position.set(-this.roadWidth / 2 - 1.2, 0.45, 0);
    const railR = new THREE.Mesh(railGeo, railMat);
    railR.position.set(this.roadWidth / 2 + 1.2, 0.45, 0);
    group.add(railL, railR);

    // Center Yellow Divider (Double dashed)
    const lineMatYellow = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.3,
      roughness: 0.5,
    });
    const lineMatWhite = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.2,
      roughness: 0.5,
    });

    // Dashed lines along segment
    const dashLength = 4;
    const dashGap = 4;
    const countDashes = Math.floor(this.segmentLength / (dashLength + dashGap));

    for (let d = 0; d < countDashes; d++) {
      const zOffset = -this.segmentLength / 2 + d * (dashLength + dashGap) + dashLength / 2;

      // Center double line
      const dashCL = new THREE.Mesh(new THREE.PlaneGeometry(0.2, dashLength), lineMatYellow);
      dashCL.rotateX(-Math.PI / 2);
      dashCL.position.set(-0.25, 0.015, zOffset);
      const dashCR = new THREE.Mesh(new THREE.PlaneGeometry(0.2, dashLength), lineMatYellow);
      dashCR.rotateX(-Math.PI / 2);
      dashCR.position.set(0.25, 0.015, zOffset);
      group.add(dashCL, dashCR);

      // Lane separator lines (-4.5m and +4.5m)
      const dashLeftLane = new THREE.Mesh(new THREE.PlaneGeometry(0.18, dashLength), lineMatWhite);
      dashLeftLane.rotateX(-Math.PI / 2);
      dashLeftLane.position.set(-4.5, 0.015, zOffset);
      const dashRightLane = new THREE.Mesh(new THREE.PlaneGeometry(0.18, dashLength), lineMatWhite);
      dashRightLane.rotateX(-Math.PI / 2);
      dashRightLane.position.set(4.5, 0.015, zOffset);
      group.add(dashLeftLane, dashRightLane);
    }

    // Street Lamps (every 60m)
    [-30, 30].forEach((zOff) => {
      const lamp = this.createStreetLamp();
      lamp.position.set(this.roadWidth / 2 + 1.8, 0, zOff);
      lamp.rotation.y = Math.PI;
      group.add(lamp);

      const lampLeft = this.createStreetLamp();
      lampLeft.position.set(-this.roadWidth / 2 - 1.8, 0, zOff);
      group.add(lampLeft);
    });

    // Roadside scenic trees & rocks along this segment
    const roadsideDecor = this.createRoadsideFoliage(this.segmentLength);
    group.add(roadsideDecor);

    return { group, zIndex: z };
  }

  private createStreetLamp(): THREE.Group {
    const lamp = new THREE.Group();
    const poleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.y = 3.5;
    lamp.add(pole);

    const armGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 8);
    armGeo.rotateZ(Math.PI / 3);
    const arm = new THREE.Mesh(armGeo, poleMat);
    arm.position.set(0.9, 6.6, 0);
    lamp.add(arm);

    // Luminaire Housing
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.15, 0.3),
      new THREE.MeshStandardMaterial({ color: 0x1e293b })
    );
    head.position.set(1.9, 7.2, 0);
    lamp.add(head);

    // Bulb emissive
    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.05, 0.25),
      new THREE.MeshStandardMaterial({
        color: 0xfff0c2,
        emissive: 0xffe082,
        emissiveIntensity: 3.5,
      })
    );
    bulb.position.set(1.9, 7.1, 0);
    lamp.add(bulb);

    return lamp;
  }

  private createRoadsideFoliage(length: number): THREE.Group {
    const group = new THREE.Group();

    const treeTypes = ['pine', 'broad', 'autumn'];
    const countTrees = 16;

    for (let i = 0; i < countTrees; i++) {
      const isLeft = Math.random() > 0.5;
      const xDist = (this.roadWidth / 2 + 5 + Math.random() * 45) * (isLeft ? -1 : 1);
      const zOffset = (Math.random() - 0.5) * length;
      const treeType = treeTypes[Math.floor(Math.random() * treeTypes.length)];

      const tree = this.createTree(treeType);
      const scale = 0.8 + Math.random() * 0.7;
      tree.scale.set(scale, scale, scale);
      tree.position.set(xDist, 0, zOffset);
      tree.rotation.y = Math.random() * Math.PI * 2;
      group.add(tree);
    }

    // Scenic rocks
    for (let r = 0; r < 6; r++) {
      const isLeft = Math.random() > 0.5;
      const x = (this.roadWidth / 2 + 3 + Math.random() * 30) * (isLeft ? -1 : 1);
      const z = (Math.random() - 0.5) * length;
      const rockGeo = new THREE.DodecahedronGeometry(1 + Math.random() * 1.5, 0);
      const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(x, 0.5, z);
      rock.rotation.set(Math.random(), Math.random(), Math.random());
      group.add(rock);
    }

    return group;
  }

  private createTree(type: string): THREE.Group {
    const tree = new THREE.Group();

    // Trunk
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x543d2b, roughness: 0.9 });
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.45, 2.5, 6), trunkMat);
    trunk.position.y = 1.25;
    trunk.castShadow = true;
    tree.add(trunk);

    if (type === 'pine') {
      const pineMat = new THREE.MeshStandardMaterial({
        color: this.currentWeather === 'autumn' ? 0xb45309 : 0x1e3a24,
        roughness: 0.8,
        flatShading: true,
      });

      // 3 Tier Cones
      [2.5, 4.0, 5.2].forEach((y, idx) => {
        const radius = 2.0 - idx * 0.45;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, 2.2, 7), pineMat);
        cone.position.y = y;
        cone.castShadow = true;
        tree.add(cone);
      });
    } else {
      // Broadleaf / Autumn Canopy
      let leafColor = 0x226b34;
      if (this.currentWeather === 'autumn') {
        const autumnHues = [0xd97706, 0xef4444, 0xf59e0b, 0xb91c1c];
        leafColor = autumnHues[Math.floor(Math.random() * autumnHues.length)];
      }

      const foliageMat = new THREE.MeshStandardMaterial({
        color: leafColor,
        roughness: 0.85,
        flatShading: true,
      });

      const sphereGeo = new THREE.IcosahedronGeometry(2.0, 1);
      const foliage = new THREE.Mesh(sphereGeo, foliageMat);
      foliage.position.y = 3.6;
      foliage.castShadow = true;
      tree.add(foliage);
    }

    return tree;
  }

  // Mountain Ranges and Distant Landscapes
  private initMountainsAndFoliage() {
    // Grand Mountain Ridge Left
    const mtnMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.95,
      flatShading: true,
    });

    for (let side = -1; side <= 1; side += 2) {
      for (let m = 0; m < 12; m++) {
        const height = 40 + Math.random() * 55;
        const radius = 50 + Math.random() * 40;
        const coneGeo = new THREE.ConeGeometry(radius, height, 6);
        const mtn = new THREE.Mesh(coneGeo, mtnMat);
        const z = (m - 6) * 75;
        const x = side * (120 + Math.random() * 80);
        mtn.position.set(x, height / 2 - 5, z);
        this.mountainsGroup.add(mtn);

        // Snow Peak Cap for tall mountains
        if (height > 65) {
          const capGeo = new THREE.ConeGeometry(radius * 0.28, height * 0.28, 6);
          const capMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
          const snowCap = new THREE.Mesh(capGeo, capMat);
          snowCap.position.set(x, height - (height * 0.28) / 2 - 5, z);
          this.mountainsGroup.add(snowCap);
        }
      }
    }

    // Distant Wind Turbines on Mountain Ridges
    [-1, 1].forEach((side) => {
      [ -150, 0, 150 ].forEach((z) => {
        const turbine = this.createWindTurbine();
        turbine.position.set(side * 140, 25, z);
        this.mountainsGroup.add(turbine);
        this.turbines.push(turbine);
      });
    });
  }

  private createWindTurbine(): THREE.Group {
    const turbine = new THREE.Group();
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.6, 1.2, 35, 8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    tower.position.y = 17.5;
    turbine.add(tower);

    // Nacelle
    const nacelle = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 1.4, 3.5),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9 })
    );
    nacelle.position.set(0, 35, 0);
    turbine.add(nacelle);

    // Rotor with 3 Blades
    const rotor = new THREE.Group();
    rotor.position.set(0, 35, 1.8);
    rotor.name = 'rotor';

    for (let b = 0; b < 3; b++) {
      const bladeGeo = new THREE.BoxGeometry(0.4, 14, 0.1);
      const blade = new THREE.Mesh(bladeGeo, new THREE.MeshStandardMaterial({ color: 0xffffff }));
      blade.position.y = 7;
      const bladePivot = new THREE.Group();
      bladePivot.rotation.z = (b * Math.PI * 2) / 3;
      bladePivot.add(blade);
      rotor.add(bladePivot);
    }
    turbine.add(rotor);

    return turbine;
  }

  // 3D Fluffy Clouds
  private initClouds() {
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      transparent: true,
      opacity: 0.85,
    });

    for (let c = 0; c < 22; c++) {
      const cloud = new THREE.Group();
      const numPuffs = 4 + Math.floor(Math.random() * 5);
      for (let p = 0; p < numPuffs; p++) {
        const puffRadius = 6 + Math.random() * 8;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(puffRadius, 8, 8), cloudMat);
        puff.position.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 15);
        cloud.add(puff);
      }
      cloud.position.set(
        (Math.random() - 0.5) * 450,
        50 + Math.random() * 30,
        (Math.random() - 0.5) * 500
      );
      this.cloudsGroup.add(cloud);
    }
  }

  // Peaceful AI Traffic Cars
  private initTraffic() {
    const laneX = [-6.75, -2.25, 2.25, 6.75];
    const colors = [0x3b82f6, 0xef4444, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xffffff, 0x334155];

    for (let i = 0; i < 6; i++) {
      const lane = Math.floor(Math.random() * 4);
      const carGroup = new THREE.Group();

      const color = colors[i % colors.length];
      const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.6 });

      // Body
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.6, 4.2), mat);
      body.position.y = 0.5;
      body.castShadow = true;
      carGroup.add(body);

      // Cabin
      const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.5, 2.0),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 })
      );
      cabin.position.set(0, 1.0, -0.2);
      carGroup.add(cabin);

      // Wheels
      const wheels: THREE.Mesh[] = [];
      const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      [
        [-0.9, 0.35, 1.2],
        [0.9, 0.35, 1.2],
        [-0.9, 0.35, -1.2],
        [0.9, 0.35, -1.2],
      ].forEach(([wx, wy, wz]) => {
        const wGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 12);
        wGeo.rotateZ(Math.PI / 2);
        const w = new THREE.Mesh(wGeo, wheelMat);
        w.position.set(wx, wy, wz);
        carGroup.add(w);
        wheels.push(w);
      });

      // Taillights
      const tl = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.1, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xff0000, emissiveIntensity: 2 })
      );
      tl.position.set(0, 0.6, -2.11);
      carGroup.add(tl);

      // Headlights
      const hl = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.1, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 })
      );
      hl.position.set(0, 0.6, 2.11);
      carGroup.add(hl);

      const zPos = 40 + i * 45 + Math.random() * 20;
      carGroup.position.set(laneX[lane], 0, zPos);

      this.scene.add(carGroup);
      this.trafficCars.push({
        group: carGroup,
        lane,
        speed: 60 + Math.random() * 35, // km/h
        zPos,
        color,
        wheels,
      });
    }
  }

  // Particle System (Rain, Autumn Leaves, Star Dust)
  public initParticles(type: WeatherPreset['particleType'], count: number) {
    if (this.particles) {
      this.scene.remove(this.particles);
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
      this.particles = null;
    }

    if (type === 'none' || count <= 0) return;

    this.particleGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = Math.random() * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 120;

      velocities[i * 3] = (Math.random() - 0.5) * 2;
      velocities[i * 3 + 1] = type === 'rain' ? -25 - Math.random() * 15 : -3 - Math.random() * 4;
      velocities[i * 3 + 2] = -10 + Math.random() * 5;
    }

    this.particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.particleGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    let particleColor = 0xa5b4fc;
    let particleSize = 0.35;

    if (type === 'autumn_leaves') {
      particleColor = 0xf59e0b;
      particleSize = 0.65;
    } else if (type === 'night_stars_dust') {
      particleColor = 0xffffff;
      particleSize = 0.45;
    }

    this.particleMaterial = new THREE.PointsMaterial({
      color: particleColor,
      size: particleSize,
      transparent: true,
      opacity: type === 'rain' ? 0.75 : 0.9,
      blending: THREE.AdditiveBlending,
    });

    this.particles = new THREE.Points(this.particleGeometry, this.particleMaterial);
    this.scene.add(this.particles);
  }

  // Update loop for infinite world scrolling & dynamic animations
  public update(playerZ: number, playerSpeedKmh: number, delta: number, weather: WeatherType) {
    this.currentWeather = weather;
    const forwardSpeedMps = (playerSpeedKmh * 1000) / 3600;

    // 1. Recycle road segments ahead of player
    this.roadSegments.forEach((segment) => {
      // If segment is behind player by more than 1 segmentLength
      if (segment.group.position.z < playerZ - this.segmentLength * 1.5) {
        // Move it to the far front
        const furthestZ = Math.max(...this.roadSegments.map((s) => s.group.position.z));
        segment.group.position.z = furthestZ + this.segmentLength;
      }
    });

    // 2. Rotate wind turbine rotors
    this.turbines.forEach((t) => {
      const rotor = t.getObjectByName('rotor');
      if (rotor) rotor.rotation.z += delta * 1.2;
    });

    // 3. Drift clouds
    this.cloudsGroup.children.forEach((cloud) => {
      cloud.position.x += delta * 1.5;
      if (cloud.position.x > 300) cloud.position.x = -300;
    });

    // 4. Update traffic cars
    const laneX = [-6.75, -2.25, 2.25, 6.75];
    this.trafficCars.forEach((car) => {
      const carSpeedMps = (car.speed * 1000) / 3600;
      car.zPos += carSpeedMps * delta;
      car.group.position.z = car.zPos;

      // Wheel rotation
      car.wheels.forEach((w) => {
        w.rotation.x += carSpeedMps * delta * 2.5;
      });

      // If traffic car falls far behind or gets too far ahead, respawn smoothly
      if (car.zPos < playerZ - 80) {
        car.zPos = playerZ + 160 + Math.random() * 80;
        car.lane = Math.floor(Math.random() * 4);
        car.group.position.x = laneX[car.lane];
        car.speed = 70 + Math.random() * 40;
      } else if (car.zPos > playerZ + 300) {
        car.zPos = playerZ - 60 - Math.random() * 30;
      }
    });

    // 5. Update Particle System (Follow player + fall)
    if (this.particles && this.particleGeometry) {
      const positions = this.particleGeometry.attributes.position.array as Float32Array;
      const count = positions.length / 3;

      for (let i = 0; i < count; i++) {
        // Fall down
        positions[i * 3 + 1] -= delta * 18;

        // Relative speed effect on z
        positions[i * 3 + 2] -= (forwardSpeedMps * 0.4 + 5) * delta;

        // Reposition if beneath ground or behind camera
        if (positions[i * 3 + 1] < 0 || positions[i * 3 + 2] < playerZ - 30) {
          positions[i * 3] = (Math.random() - 0.5) * 70;
          positions[i * 3 + 1] = 25 + Math.random() * 15;
          positions[i * 3 + 2] = playerZ + Math.random() * 90;
        }
      }

      this.particleGeometry.attributes.position.needsUpdate = true;
    }
  }

  public dispose() {
    this.roadSegments.forEach((s) => {
      this.scene.remove(s.group);
    });
    this.trafficCars.forEach((c) => {
      this.scene.remove(c.group);
    });
    if (this.particles) {
      this.scene.remove(this.particles);
    }
  }
}
