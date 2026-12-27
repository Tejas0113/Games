import * as THREE from 'three';
import {
  VehicleConfig,
  WeatherType,
  CameraView,
  PlayerControls,
  DrivingStats,
} from '../types';
import { WEATHER_PRESETS } from '../data/environments';
import { build3DVehicle, BuiltVehicle } from './vehicleModels';
import { WorldBuilder } from './worldBuilder';
import { soundEngine } from '../audio/soundEngine';

export class SceneManager {
  private container: HTMLElement;
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public renderer: THREE.WebGLRenderer;

  private worldBuilder: WorldBuilder | null = null;

  // Lighting
  private ambientLight: THREE.AmbientLight;
  private sunLight: THREE.DirectionalLight;
  private hemisphereLight: THREE.HemisphereLight;

  // Active vehicle in gameplay
  private activeVehicleConfig: VehicleConfig;
  private activeVehicleMesh: BuiltVehicle | null = null;
  private vehicleColorHex: string;

  // Showroom vehicle
  private showroomVehicle: BuiltVehicle | null = null;
  private showroomFloor: THREE.Mesh | null = null;
  private showroomLight: THREE.PointLight | null = null;

  // Mode: 'game' or 'showroom'
  private mode: 'game' | 'showroom' = 'game';

  // Physics & Vehicle State
  private vehiclePos = new THREE.Vector3(0, 0, 0);
  private vehicleVelocity = new THREE.Vector3(0, 0, 0);
  private speedKmh = 0;
  private steerAngle = 0;
  private currentLane = 0;
  private distanceTraveled = 0;
  private timeDriven = 0;
  private topSpeedReached = 0;

  // Camera settings
  private cameraView: CameraView = 'chase';
  private targetCameraPos = new THREE.Vector3();
  private targetCameraLookAt = new THREE.Vector3();
  private baseFov = 65;

  // Weather
  private currentWeather: WeatherType = 'day';

  // Animation Loop
  private animationFrameId: number | null = null;
  private clock = new THREE.Clock();

  // Telemetry callback to UI
  private onTelemetryUpdate?: (stats: DrivingStats) => void;

  // Resize Observer
  private resizeObserver: ResizeObserver | null = null;

  constructor(
    container: HTMLElement,
    initialVehicle: VehicleConfig,
    initialWeather: WeatherType = 'day',
    onTelemetry?: (stats: DrivingStats) => void
  ) {
    this.container = container;
    this.activeVehicleConfig = initialVehicle;
    this.vehicleColorHex = initialVehicle.defaultColor;
    this.currentWeather = initialWeather;
    this.onTelemetryUpdate = onTelemetry;

    // 1. Init Three Scene
    this.scene = new THREE.Scene();

    // 2. Init Camera
    const aspect = container.clientWidth / (container.clientHeight || 1);
    this.camera = new THREE.PerspectiveCamera(this.baseFov, aspect, 0.1, 1000);
    this.camera.position.set(0, 3, -7);

    // 3. Init Renderer with high visual fidelity
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    container.appendChild(this.renderer.domElement);

    // 4. Lights
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(this.ambientLight);

    this.sunLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    this.sunLight.position.set(80, 140, -160);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 400;
    this.sunLight.shadow.camera.left = -50;
    this.sunLight.shadow.camera.right = 50;
    this.sunLight.shadow.camera.top = 50;
    this.sunLight.shadow.camera.bottom = -50;
    this.scene.add(this.sunLight);

    this.hemisphereLight = new THREE.HemisphereLight(0x60a5fa, 0x1e293b, 0.6);
    this.scene.add(this.hemisphereLight);

    // 5. Init World and Spawn Vehicle
    this.worldBuilder = new WorldBuilder(this.scene);
    this.applyWeather(this.currentWeather);
    this.spawnVehicle(this.activeVehicleConfig, this.vehicleColorHex);

    // 6. Handle Container Resize
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    // 7. Start Loop
    this.startLoop();
  }

  public setMode(newMode: 'game' | 'showroom') {
    this.mode = newMode;
    if (newMode === 'showroom') {
      this.initShowroom();
    } else {
      this.cleanupShowroom();
      this.spawnVehicle(this.activeVehicleConfig, this.vehicleColorHex);
      this.applyWeather(this.currentWeather);
    }
  }

  private initShowroom() {
    // Hide game elements
    if (this.activeVehicleMesh) {
      this.scene.remove(this.activeVehicleMesh.group);
      this.activeVehicleMesh = null;
    }
    if (this.worldBuilder) {
      this.worldBuilder.roadSegments.forEach((s) => (s.group.visible = false));
      this.worldBuilder.trafficCars.forEach((c) => (c.group.visible = false));
      this.worldBuilder.mountainsGroup.visible = false;
      this.worldBuilder.cloudsGroup.visible = false;
    }

    // Showroom studio background
    this.scene.background = new THREE.Color(0x0a0d14);
    this.scene.fog = new THREE.Fog(0x0a0d14, 15, 60);

    // Studio Floor with circular podium
    if (!this.showroomFloor) {
      const floorGeo = new THREE.CylinderGeometry(8, 8.2, 0.4, 48);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.9,
        roughness: 0.15,
      });
      this.showroomFloor = new THREE.Mesh(floorGeo, floorMat);
      this.showroomFloor.position.set(0, -0.2, 0);
      this.showroomFloor.receiveShadow = true;

      // Glowing edge ring
      const ringGeo = new THREE.TorusGeometry(8.1, 0.08, 16, 64);
      ringGeo.rotateX(Math.PI / 2);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 3,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.02;
      this.showroomFloor.add(ring);

      this.scene.add(this.showroomFloor);
    }
    this.showroomFloor.visible = true;

    // Showroom Spotlight overhead
    if (!this.showroomLight) {
      this.showroomLight = new THREE.PointLight(0xffffff, 3.5, 40);
      this.showroomLight.position.set(0, 8, 0);
      this.showroomLight.castShadow = true;
      this.scene.add(this.showroomLight);
    }
    this.showroomLight.visible = true;

    this.ambientLight.intensity = 1.2;
    this.ambientLight.color.set(0xffffff);

    // Build showroom vehicle
    this.updateShowroomVehicle(this.activeVehicleConfig, this.vehicleColorHex);
  }

  public updateShowroomVehicle(config: VehicleConfig, colorHex?: string) {
    if (this.showroomVehicle) {
      this.scene.remove(this.showroomVehicle.group);
      this.showroomVehicle = null;
    }
    this.activeVehicleConfig = config;
    if (colorHex) this.vehicleColorHex = colorHex;

    this.showroomVehicle = build3DVehicle(config, this.vehicleColorHex);
    this.showroomVehicle.group.position.set(0, 0, 0);
    this.scene.add(this.showroomVehicle.group);
  }

  private cleanupShowroom() {
    if (this.showroomVehicle) {
      this.scene.remove(this.showroomVehicle.group);
      this.showroomVehicle = null;
    }
    if (this.showroomFloor) this.showroomFloor.visible = false;
    if (this.showroomLight) this.showroomLight.visible = false;

    if (this.worldBuilder) {
      this.worldBuilder.roadSegments.forEach((s) => (s.group.visible = true));
      this.worldBuilder.trafficCars.forEach((c) => (c.group.visible = true));
      this.worldBuilder.mountainsGroup.visible = true;
      this.worldBuilder.cloudsGroup.visible = true;
    }
  }

  public spawnVehicle(config: VehicleConfig, customColorHex?: string) {
    if (this.activeVehicleMesh) {
      this.scene.remove(this.activeVehicleMesh.group);
      this.activeVehicleMesh = null;
    }

    this.activeVehicleConfig = config;
    if (customColorHex) this.vehicleColorHex = customColorHex;

    this.activeVehicleMesh = build3DVehicle(config, this.vehicleColorHex);
    this.activeVehicleMesh.group.position.copy(this.vehiclePos);
    this.scene.add(this.activeVehicleMesh.group);
  }

  public setVehicleColor(colorHex: string) {
    this.vehicleColorHex = colorHex;
    if (this.mode === 'showroom') {
      this.updateShowroomVehicle(this.activeVehicleConfig, colorHex);
    } else {
      this.spawnVehicle(this.activeVehicleConfig, colorHex);
    }
  }

  public applyWeather(weather: WeatherType) {
    this.currentWeather = weather;
    const preset = WEATHER_PRESETS[weather] || WEATHER_PRESETS.day;

    this.scene.background = new THREE.Color(preset.skyColor);
    this.scene.fog = new THREE.Fog(preset.fogColor, preset.fogNear, preset.fogFar);

    this.sunLight.color.set(preset.sunColor);
    this.sunLight.intensity = preset.sunIntensity;
    this.sunLight.position.set(...preset.sunPosition);

    this.ambientLight.color.set(preset.ambientColor);
    this.ambientLight.intensity = preset.ambientIntensity;

    if (this.worldBuilder) {
      this.worldBuilder.initParticles(preset.particleType, preset.particleCount);
    }

    // Toggle vehicle headlights automatically at night or rain
    const shouldHeadlightsOn = weather === 'night' || weather === 'rainy';
    this.toggleHeadlights(shouldHeadlightsOn);
  }

  public toggleHeadlights(forceState?: boolean) {
    if (!this.activeVehicleMesh) return;
    const lights = this.activeVehicleMesh.headlightLights;
    lights.forEach((l) => {
      l.visible = forceState !== undefined ? forceState : !l.visible;
    });
  }

  public setCameraView(view: CameraView) {
    this.cameraView = view;
  }

  // Main Loop
  private startLoop() {
    const animate = () => {
      this.animationFrameId = requestAnimationFrame(animate);
      const delta = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.getElapsedTime();

      if (this.mode === 'game') {
        this.updateGameplay(delta, elapsed);
      } else {
        this.updateShowroom(delta, elapsed);
      }

      this.renderer.render(this.scene, this.camera);
    };
    animate();
  }

  private updateShowroom(delta: number, elapsed: number) {
    // Smooth showroom 360 turntable rotation
    if (this.showroomVehicle) {
      this.showroomVehicle.group.rotation.y = elapsed * 0.4;
      if (this.showroomVehicle.specialAnimations) {
        this.showroomVehicle.specialAnimations(elapsed, 0.1, 0, false);
      }
    }

    // Camera orbit for showroom
    const camRadius = 8.5;
    const camHeight = 2.4;
    this.camera.position.set(
      Math.sin(elapsed * 0.15) * camRadius,
      camHeight,
      Math.cos(elapsed * 0.15) * camRadius
    );
    this.camera.lookAt(0, 0.8, 0);
  }

  // Update gameplay frame
  private updateGameplay(delta: number, elapsed: number) {
    if (!this.activeVehicleMesh) return;

    // 1. Calculate physics
    const topSpeed = this.activeVehicleConfig.topSpeed;
    const accelRate = (100 / this.activeVehicleConfig.acceleration) * 2.8; // km/h per sec
    const brakeRate = 85; // km/h per sec
    const friction = 12; // rolling drag

    const controls = (window as any).__CURRENT_CONTROLS as PlayerControls || {
      throttle: 0,
      brake: 0,
      steer: 0,
      handbrake: false,
      boost: false,
      horn: false,
      headlights: false,
      wipers: false,
    };

    let targetThrottle = controls.throttle;
    if (controls.boost) targetThrottle = 1.35; // Boost extra throttle

    if (targetThrottle > 0) {
      this.speedKmh += accelRate * targetThrottle * delta;
    } else if (controls.brake > 0) {
      this.speedKmh -= brakeRate * controls.brake * delta;
    } else {
      this.speedKmh -= friction * delta;
    }

    if (controls.handbrake) {
      this.speedKmh -= brakeRate * 1.5 * delta;
    }

    // Speed limits
    const maxSpeed = controls.boost ? topSpeed * 1.25 : topSpeed;
    this.speedKmh = Math.max(0, Math.min(this.speedKmh, maxSpeed));

    // Distance & time tracking
    const speedMps = (this.speedKmh * 1000) / 3600;
    this.distanceTraveled += speedMps * delta;
    if (this.speedKmh > 1) this.timeDriven += delta;
    if (this.speedKmh > this.topSpeedReached) this.topSpeedReached = Math.round(this.speedKmh);

    // Lateral Steering & Lane position
    const steerResponsiveness = (this.activeVehicleConfig.handling / 10) * 14;
    const speedSteerFactor = Math.min(this.speedKmh / 50, 1.0);
    this.steerAngle = THREE.MathUtils.lerp(this.steerAngle, controls.steer, delta * 10);

    // Lateral position with road bounds (-7.5m to 7.5m)
    this.vehiclePos.x += this.steerAngle * steerResponsiveness * speedSteerFactor * delta;
    this.vehiclePos.x = Math.max(-7.8, Math.min(7.8, this.vehiclePos.x));

    // Forward Z translation
    this.vehiclePos.z += speedMps * delta;

    // Update vehicle 3D group position & orientation
    this.activeVehicleMesh.group.position.copy(this.vehiclePos);
    this.activeVehicleMesh.group.rotation.y = this.steerAngle * 0.15; // subtle vehicle yaw with steering

    // Slight suspension roll & pitch
    this.activeVehicleMesh.group.rotation.z = -this.steerAngle * 0.04;
    const accelPitch = (targetThrottle - controls.brake) * 0.02;
    this.activeVehicleMesh.group.rotation.x = -accelPitch;

    // Wheel rotation & steering wheel angle
    const wheelRotSpeed = speedMps * delta * 2.8;
    this.activeVehicleMesh.wheels.forEach((w) => {
      w.rotation.x += wheelRotSpeed;
    });
    this.activeVehicleMesh.steeringWheels.forEach((w) => {
      w.rotation.y = this.steerAngle * 0.45;
    });

    // Special vehicle animation callback (pulley spin, motorcycle lean, ambulance strobe)
    if (this.activeVehicleMesh.specialAnimations) {
      this.activeVehicleMesh.specialAnimations(
        elapsed,
        this.speedKmh / topSpeed,
        this.steerAngle,
        controls.brake > 0
      );
    }

    // Taillight brake flare
    const isBraking = controls.brake > 0 || controls.handbrake;
    this.activeVehicleMesh.taillights.forEach((tl) => {
      const mat = tl.material as THREE.MeshStandardMaterial;
      if (mat) mat.emissiveIntensity = isBraking ? 5 : 1.8;
    });

    // Sun follow player forward position
    this.sunLight.position.z = this.vehiclePos.z - 160;
    this.sunLight.target.position.z = this.vehiclePos.z;

    // Update infinite world
    if (this.worldBuilder) {
      this.worldBuilder.update(this.vehiclePos.z, this.speedKmh, delta, this.currentWeather);
    }

    // 2. Camera tracking & cinematic views
    this.updateCamera(delta);

    // 3. Audio telemetry update
    const rpmRatio = Math.min(1.0, 0.15 + (this.speedKmh / topSpeed) * 0.85);
    soundEngine.updateTelemetry(
      this.speedKmh,
      rpmRatio,
      controls.throttle,
      controls.brake,
      this.activeVehicleConfig.engineSoundType,
      this.currentWeather
    );

    // 4. Send telemetry to UI
    if (this.onTelemetryUpdate) {
      const gear = Math.min(7, Math.max(1, Math.floor(this.speedKmh / 40) + 1));
      const rpm = Math.round(1000 + rpmRatio * 7000);
      this.onTelemetryUpdate({
        speed: Math.round(this.speedKmh),
        rpm,
        gear,
        distanceTraveled: Math.round(this.distanceTraveled),
        timeDriven: Math.round(this.timeDriven),
        topSpeedReached: this.topSpeedReached,
        currentLane: Math.round((this.vehiclePos.x + 7.5) / 3.75),
      });
    }
  }

  // Camera positioning system
  private updateCamera(delta: number) {
    const vPos = this.vehiclePos;
    const speedRatio = this.speedKmh / this.activeVehicleConfig.topSpeed;

    switch (this.cameraView) {
      case 'hood':
        this.targetCameraPos.set(vPos.x, vPos.y + 0.9, vPos.z + 1.2);
        this.targetCameraLookAt.set(vPos.x, vPos.y + 0.9, vPos.z + 30);
        break;

      case 'cockpit':
        this.targetCameraPos.set(vPos.x - 0.25, vPos.y + 1.15, vPos.z - 0.2);
        this.targetCameraLookAt.set(vPos.x, vPos.y + 1.0, vPos.z + 35);
        break;

      case 'cinematic':
        // Smooth sweeping drone angle
        const angle = this.clock.getElapsedTime() * 0.2;
        this.targetCameraPos.set(
          vPos.x + Math.sin(angle) * 7.5,
          vPos.y + 2.8 + Math.cos(angle) * 0.8,
          vPos.z - 6.5
        );
        this.targetCameraLookAt.set(vPos.x, vPos.y + 0.9, vPos.z + 10);
        break;

      case 'chase':
      default:
        // Dynamic chase cam with speed-based distance & spring damping
        const camDist = 6.2 + speedRatio * 1.5;
        const camHeight = 2.4 + speedRatio * 0.4;
        this.targetCameraPos.set(vPos.x * 0.65, vPos.y + camHeight, vPos.z - camDist);
        this.targetCameraLookAt.set(vPos.x * 0.85, vPos.y + 1.0, vPos.z + 15);
        break;
    }

    // Dynamic FOV widening on high speed
    const targetFov = this.baseFov + speedRatio * 14;
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 4);
    this.camera.updateProjectionMatrix();

    // Smooth camera damping
    this.camera.position.lerp(this.targetCameraPos, delta * 8);
    this.camera.lookAt(this.targetCameraLookAt);
  }

  private handleResize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.worldBuilder) {
      this.worldBuilder.dispose();
    }
    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
