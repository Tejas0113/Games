/**
 * Endless Highway 3D - Master Three.js Game Engine
 * Coordinates rendering, camera physics, weather, day/night cycles, inputs, collisions & scoring.
 */

import * as THREE from 'three';
import { 
  GameState, 
  CameraMode, 
  GameSettings, 
  GameStats, 
  DayNightCycle, 
  BiomeType,
  ToastMessage
} from './types';
import { RoadManager, ROAD_WIDTH } from './roadManager';
import { TrafficManager } from './trafficManager';
import { createPlayerCar, CarModelHandle } from './models';
import { CARS_CATALOG } from './carsData';
import { audioManager } from './audio';

export interface EngineCallbacks {
  onStatsUpdate: (stats: GameStats) => void;
  onGameStateChange: (state: GameState) => void;
  onToast: (toast: ToastMessage) => void;
  onBiomeChange: (biome: BiomeType) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;

  // Subsystems
  private roadManager: RoadManager;
  private trafficManager: TrafficManager;
  private playerCarHandle: CarModelHandle | null = null;
  private callbacks: EngineCallbacks;

  // Environment & Lighting
  private dirLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private ambientLight: THREE.AmbientLight;
  private dayTime = 0.25; // 0.0 = midnight, 0.25 = noon, 0.5 = sunset, 0.75 = night

  // Weather & Particles
  private rainParticles: THREE.Points | null = null;
  private rainCount = 1800;
  private sparkParticles: THREE.Points | null = null;
  private speedLines: THREE.LineSegments | null = null;

  // Gameplay State
  private state: GameState = 'MENU';
  private selectedCarId = 'apex_cruiser';
  private selectedCarColor = '#ef4444';
  private cameraMode: CameraMode = 'THIRD_PERSON';
  private settings: GameSettings;

  // Driving Physics Variables
  private playerX = 0;
  private playerZ = 0;
  private playerSpeedKmh = 0;
  private playerVx = 0;
  private playerSteerAngle = 0;
  private playerBodyRoll = 0;
  private playerPitch = 0;
  private playerSpinOut = 0;
  private isCrashing = false;
  private crashTimer = 0;

  // Scoring & Stats
  private distanceMeters = 0;
  private score = 0;
  private nearMissCount = 0;
  private combo = 1;
  private comboTimer = 0;
  private overtakeCount = 0;
  private timePlayed = 0;
  private topSpeedReached = 0;
  private bestDistanceMeters = 0;
  private bestScore = 0;

  // Controls Input State
  private keys: { [key: string]: boolean } = {};
  private mouseX = 0;
  private isMouseDownLeft = false;
  private isMouseDownRight = false;
  private touchSteer = 0;
  private touchGas = false;
  private touchBrake = false;

  // Camera dynamics
  private cameraTargetPos = new THREE.Vector3();
  private cameraLookTarget = new THREE.Vector3();
  private cameraShakeIntensity = 0;
  private menuOrbitAngle = 0;

  // Frame timing
  private lastTime = 0;
  private animFrameId: number | null = null;
  private fpsCounter = 60;
  private frameCount = 0;
  private fpsTimer = 0;

  constructor(container: HTMLElement, settings: GameSettings, callbacks: EngineCallbacks) {
    this.container = container;
    this.settings = settings;
    this.callbacks = callbacks;

    // Load best scores from localStorage
    try {
      this.bestDistanceMeters = parseFloat(localStorage.getItem('endless_hwy_best_dist') || '0');
      this.bestScore = parseInt(localStorage.getItem('endless_hwy_best_score') || '0', 10);
    } catch {
      // Ignored
    }

    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0284c7);
    this.scene.fog = new THREE.FogExp2(0x93c5fd, 0.0035);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1500);

    // 2. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: settings.graphics !== 'LOW',
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, settings.graphics === 'ULTRA' ? 2 : 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = settings.graphics !== 'LOW';
    this.renderer.shadowMap.type = settings.graphics === 'ULTRA' ? THREE.PCFSoftShadowMap : THREE.BasicShadowMap;
    container.appendChild(this.renderer.domElement);

    // 3. Lighting
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x14532d, 0.6);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(0xfffbeb, 1.4);
    this.dirLight.position.set(40, 70, 30);
    this.dirLight.castShadow = settings.graphics !== 'LOW';
    this.dirLight.shadow.mapSize.width = 1024;
    this.dirLight.shadow.mapSize.height = 1024;
    this.dirLight.shadow.camera.near = 10;
    this.dirLight.shadow.camera.far = 200;
    this.dirLight.shadow.camera.left = -30;
    this.dirLight.shadow.camera.right = 30;
    this.dirLight.shadow.camera.top = 30;
    this.dirLight.shadow.camera.bottom = -30;
    this.scene.add(this.dirLight);

    // 4. Managers
    this.roadManager = new RoadManager(this.scene);
    this.trafficManager = new TrafficManager(this.scene);

    // Traffic Near-Miss & Overtake Callbacks
    this.trafficManager.onNearMiss = (_vehicle, _bonus) => {
      if (this.state !== 'PLAYING' || this.isCrashing) return;
      this.nearMissCount++;
      this.combo++;
      this.comboTimer = 3.5; // 3.5s combo sustain window

      const nearMissPoints = 150 * this.combo;
      this.score += nearMissPoints;
      this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.25);

      audioManager.playNearMiss();

      this.callbacks.onToast({
        id: `nm_${Date.now()}`,
        text: 'NEAR MISS!',
        subtext: `+${nearMissPoints} PTS (${this.combo}x COMBO)`,
        type: 'near-miss',
        points: nearMissPoints,
        timestamp: Date.now(),
      });
    };

    this.trafficManager.onOvertake = () => {
      if (this.state !== 'PLAYING' || this.isCrashing) return;
      this.overtakeCount++;
      this.score += 25 * this.combo;
    };

    // 5. Build Initial Systems
    this.spawnPlayerCar();
    this.setupWeatherAndParticles();
    this.setupEventListeners();
    this.updateEnvironmentLighting();

    // Start loop
    this.lastTime = performance.now();
    this.loop = this.loop.bind(this);
    this.animFrameId = requestAnimationFrame(this.loop);
  }

  private spawnPlayerCar() {
    if (this.playerCarHandle) {
      this.scene.remove(this.playerCarHandle.root);
    }
    this.playerCarHandle = createPlayerCar(this.selectedCarId, this.selectedCarColor);
    this.playerCarHandle.root.position.set(this.playerX, 0, this.playerZ);
    this.scene.add(this.playerCarHandle.root);
  }

  private setupWeatherAndParticles() {
    // 1. Rain Particle System
    const rainGeo = new THREE.BufferGeometry();
    const rainPositions = new Float32Array(this.rainCount * 3);
    for (let i = 0; i < this.rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 80;
      rainPositions[i * 3 + 1] = Math.random() * 40;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 80;
    }
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0x93c5fd,
      size: 0.25,
      transparent: true,
      opacity: 0.65,
    });
    this.rainParticles = new THREE.Points(rainGeo, rainMat);
    this.rainParticles.visible = false;
    this.scene.add(this.rainParticles);

    // 2. High-speed streaks
    const lineGeo = new THREE.BufferGeometry();
    const linePositions: number[] = [];
    for (let i = 0; i < 60; i++) {
      const x = (Math.random() - 0.5) * 20;
      const y = Math.random() * 6 + 0.5;
      const z = (Math.random() - 0.5) * 40;
      linePositions.push(x, y, z, x, y, z - 8);
    }
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
    this.speedLines = new THREE.LineSegments(lineGeo, lineMat);
    this.speedLines.visible = false;
    this.scene.add(this.speedLines);
  }

  private setupEventListeners() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);

    const canvas = this.renderer.domElement;
    canvas.addEventListener('mousemove', this.handleMouseMove);
    canvas.addEventListener('mousedown', this.handleMouseDown);
    canvas.addEventListener('mouseup', this.handleMouseUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;

    // Prevent scrolling with arrows/space
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'KeyC') {
      this.toggleCameraMode();
    }

    if (e.code === 'KeyP' || e.code === 'Escape') {
      if (this.state === 'PLAYING') {
        this.pauseGame();
      } else if (this.state === 'PAUSED') {
        this.resumeGame();
      }
    }

    if (e.code === 'KeyR' && this.state === 'GAMEOVER') {
      this.restartGame();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (!this.settings.mouseSteering || this.state !== 'PLAYING') return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    this.mouseX = nx;
  };

  private handleMouseDown = (e: MouseEvent) => {
    audioManager.init();
    audioManager.resume();
    if (e.button === 0) this.isMouseDownLeft = true;
    if (e.button === 2) this.isMouseDownRight = true;
  };

  private handleMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.isMouseDownLeft = false;
    if (e.button === 2) this.isMouseDownRight = false;
  };

  private handleResize = () => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  // -------------------------------------------------------------
  // GAME LIFECYCLE CONTROLS
  // -------------------------------------------------------------

  public startGame() {
    audioManager.init();
    audioManager.resume();
    audioManager.startMusic();

    this.state = 'PLAYING';
    this.playerX = 0;
    this.playerZ = 0;
    this.playerSpeedKmh = 0;
    this.playerVx = 0;
    this.playerSteerAngle = 0;
    this.playerBodyRoll = 0;
    this.playerPitch = 0;
    this.playerSpinOut = 0;
    this.isCrashing = false;
    this.crashTimer = 0;

    this.distanceMeters = 0;
    this.score = 0;
    this.nearMissCount = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.overtakeCount = 0;
    this.timePlayed = 0;
    this.topSpeedReached = 0;

    this.roadManager.reset();
    this.trafficManager.init(this.playerZ);
    this.spawnPlayerCar();

    this.callbacks.onGameStateChange('PLAYING');
  }

  public pauseGame() {
    if (this.state !== 'PLAYING') return;
    this.state = 'PAUSED';
    audioManager.stopMusic();
    audioManager.updateEngineSound(0, false, false, false);
    this.callbacks.onGameStateChange('PAUSED');
  }

  public resumeGame() {
    if (this.state !== 'PAUSED') return;
    this.state = 'PLAYING';
    if (this.settings.musicEnabled) audioManager.startMusic();
    this.callbacks.onGameStateChange('PLAYING');
  }

  public restartGame() {
    this.startGame();
  }

  public goToMenu() {
    this.state = 'MENU';
    audioManager.stopMusic();
    audioManager.updateEngineSound(0, false, false, false);
    this.callbacks.onGameStateChange('MENU');
  }

  public selectCar(carId: string, color?: string) {
    this.selectedCarId = carId;
    if (color) {
      this.selectedCarColor = color;
    } else {
      const c = CARS_CATALOG.find((x) => x.id === carId);
      if (c) this.selectedCarColor = c.color;
    }
    this.spawnPlayerCar();
  }

  public toggleCameraMode() {
    if (this.cameraMode === 'THIRD_PERSON') {
      this.cameraMode = 'CHASE';
    } else if (this.cameraMode === 'CHASE') {
      this.cameraMode = 'HOOD';
    } else {
      this.cameraMode = 'THIRD_PERSON';
    }
    audioManager.playClick();
  }

  public setCameraMode(mode: CameraMode) {
    this.cameraMode = mode;
  }

  public setTouchControls(steer: number, gas: boolean, brake: boolean) {
    this.touchSteer = steer;
    this.touchGas = gas;
    this.touchBrake = brake;
  }

  public updateSettings(newSettings: GameSettings) {
    this.settings = newSettings;
    audioManager.setSoundEnabled(newSettings.soundEnabled);
    audioManager.setMusicEnabled(newSettings.musicEnabled);
    audioManager.setSoundVolume(newSettings.soundVolume);
    audioManager.setMusicVolume(newSettings.musicVolume);

    this.renderer.shadowMap.enabled = newSettings.graphics !== 'LOW';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, newSettings.graphics === 'ULTRA' ? 2 : 1.5));
  }

  // -------------------------------------------------------------
  // ENVIRONMENT & LIGHTING UPDATE
  // -------------------------------------------------------------

  private updateEnvironmentLighting() {
    let mode = this.settings.dayNight;
    if (mode === 'AUTO') {
      // Cycle time based on distance traveled (every 3 km is a cycle)
      const cycle = (this.distanceMeters % 3000) / 3000;
      if (cycle < 0.45) mode = 'DAY';
      else if (cycle < 0.65) mode = 'SUNSET';
      else mode = 'NIGHT';
    }

    const isRain = this.settings.weather === 'RAIN' || (this.settings.weather === 'AUTO' && this.roadManager.getCurrentBiome() === 'SUNSET_MOUNTAIN' && Math.sin(this.distanceMeters * 0.002) > 0.4);

    if (this.rainParticles) {
      this.rainParticles.visible = isRain;
    }

    if (mode === 'DAY') {
      this.scene.background = new THREE.Color(isRain ? 0x475569 : 0x38bdf8);
      this.scene.fog = new THREE.FogExp2(isRain ? 0x64748b : 0xbae6fd, isRain ? 0.006 : 0.0035);
      this.dirLight.color.setHex(0xfffbeb);
      this.dirLight.intensity = isRain ? 0.9 : 1.6;
      this.ambientLight.color.setHex(0xffffff);
      this.ambientLight.intensity = isRain ? 0.5 : 0.8;
      this.hemiLight.color.setHex(0xe0f2fe);
      this.hemiLight.groundColor.setHex(0x15803d);
    } else if (mode === 'SUNSET') {
      this.scene.background = new THREE.Color(0xf97316);
      this.scene.fog = new THREE.FogExp2(0xfdba74, 0.0045);
      this.dirLight.color.setHex(0xfb923c);
      this.dirLight.intensity = 1.8;
      this.ambientLight.color.setHex(0xfed7aa);
      this.ambientLight.intensity = 0.65;
      this.hemiLight.color.setHex(0xfdba74);
      this.hemiLight.groundColor.setHex(0x7c2d12);
    } else {
      // NIGHT
      this.scene.background = new THREE.Color(0x030712);
      this.scene.fog = new THREE.FogExp2(0x0f172a, 0.005);
      this.dirLight.color.setHex(0x60a5fa);
      this.dirLight.intensity = 0.35;
      this.ambientLight.color.setHex(0x1e293b);
      this.ambientLight.intensity = 0.35;
      this.hemiLight.color.setHex(0x1e293b);
      this.hemiLight.groundColor.setHex(0x020617);
    }

    // Streetlamps & Headlights emissive control
    const isNightOrRain = mode === 'NIGHT' || isRain || mode === 'SUNSET';
    if (this.playerCarHandle) {
      if (this.playerCarHandle.underglow) {
        this.playerCarHandle.underglow.intensity = isNightOrRain ? 2.5 : 0.5;
      }
    }
  }

  // -------------------------------------------------------------
  // MASTER GAME LOOP
  // -------------------------------------------------------------

  private loop = (time: number) => {
    this.animFrameId = requestAnimationFrame(this.loop);

    const delta = Math.min((time - this.lastTime) / 1000, 0.1);
    this.lastTime = time;

    // FPS Meter
    this.frameCount++;
    this.fpsTimer += delta;
    if (this.fpsTimer >= 0.5) {
      this.fpsCounter = Math.round((this.frameCount / this.fpsTimer));
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    if (this.state === 'PLAYING') {
      this.updateGameplay(delta);
    } else if (this.state === 'MENU' || this.state === 'GARAGE') {
      this.updateMenuScene(delta);
    }

    this.updateParticles(delta);
    this.updateEnvironmentLighting();

    // Render 3D Scene
    this.renderer.render(this.scene, this.camera);
  };

  private updateMenuScene(delta: number) {
    this.menuOrbitAngle += delta * 0.4;

    if (this.playerCarHandle) {
      const radius = 8.5;
      const camX = Math.sin(this.menuOrbitAngle) * radius;
      const camZ = Math.cos(this.menuOrbitAngle) * radius;
      this.camera.position.set(camX, 2.8, camZ);
      this.camera.lookAt(0, 0.8, 0);

      // Subtle wheel idle
      for (const w of this.playerCarHandle.frontWheels) {
        w.rotation.x -= delta * 0.5;
      }
    }
  }

  private updateGameplay(delta: number) {
    this.timePlayed += delta;

    // Get current car stats
    const carStats = CARS_CATALOG.find((c) => c.id === this.selectedCarId) || CARS_CATALOG[0];

    if (!this.isCrashing) {
      // 1. Acceleration / Braking Input
      const isUp = this.keys['KeyW'] || this.keys['ArrowUp'] || this.isMouseDownLeft || this.touchGas;
      const isDown = this.keys['KeyS'] || this.keys['ArrowDown'] || this.isMouseDownRight || this.touchBrake;
      const isSpace = this.keys['Space'];

      // Acceleration mechanics
      if (isUp) {
        const accelRate = 48 * carStats.acceleration;
        this.playerSpeedKmh += accelRate * delta;
      } else if (isDown) {
        const brakeRate = 80 * carStats.braking;
        this.playerSpeedKmh -= brakeRate * delta;
      } else if (isSpace) {
        const eBrakeRate = 120 * carStats.braking;
        this.playerSpeedKmh -= eBrakeRate * delta;
        audioManager.playTireScreech();
        this.cameraShakeIntensity = Math.max(this.cameraShakeIntensity, 0.35);
      } else {
        // Natural air resistance and road friction
        this.playerSpeedKmh -= 18 * delta;
      }

      // Clamp speed
      this.playerSpeedKmh = Math.max(0, Math.min(carStats.topSpeedKmh, this.playerSpeedKmh));
      if (this.playerSpeedKmh > this.topSpeedReached) {
        this.topSpeedReached = this.playerSpeedKmh;
      }

      // 2. Steering Input
      let steerInput = 0;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) steerInput -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) steerInput += 1;
      if (this.touchSteer !== 0) steerInput = this.touchSteer;

      if (this.settings.mouseSteering && Math.abs(this.mouseX) > 0.05) {
        steerInput = Math.min(1, Math.max(-1, this.mouseX * 1.8));
      }

      // Responsive steering physics (scales smoothly with speed)
      const speedFactor = Math.min(1.0, this.playerSpeedKmh / 60);
      const handlingRate = 22 * carStats.handling * speedFactor;

      this.playerVx = THREE.MathUtils.lerp(this.playerVx, steerInput * handlingRate, delta * 12);
      this.playerX += this.playerVx * delta;

      // Body roll & wheel steering angles
      this.playerSteerAngle = THREE.MathUtils.lerp(this.playerSteerAngle, -steerInput * 0.45, delta * 15);
      this.playerBodyRoll = THREE.MathUtils.lerp(this.playerBodyRoll, -steerInput * 0.09 * (this.playerSpeedKmh / 150), delta * 12);
      this.playerPitch = THREE.MathUtils.lerp(this.playerPitch, isUp ? 0.025 : (isDown ? -0.04 : 0), delta * 10);

      // Guardrail collision bounds
      const maxRoadX = ROAD_WIDTH / 2 + 1.2;
      if (Math.abs(this.playerX) > maxRoadX) {
        this.playerX = Math.sign(this.playerX) * maxRoadX;
        this.playerVx *= -0.4;
        this.playerSpeedKmh = Math.max(20, this.playerSpeedKmh - 35);
        this.cameraShakeIntensity = 0.5;
        audioManager.playTireScreech();
      }

      // 3. Move Player along Highway (Negative Z)
      const speedMs = (this.playerSpeedKmh * 1000) / 3600;
      this.playerZ -= speedMs * delta;
      this.distanceMeters += speedMs * delta;

      // Distance score points
      this.score += Math.round(speedMs * delta * 1.2 * (this.playerSpeedKmh > 180 ? 1.5 : 1.0));

      // Combo decay timer
      if (this.comboTimer > 0) {
        this.comboTimer -= delta;
        if (this.comboTimer <= 0) {
          this.combo = 1;
        }
      }

      // Brake lights activation
      if (this.playerCarHandle) {
        for (const bl of this.playerCarHandle.brakeLights) {
          (bl.material as THREE.MeshStandardMaterial).emissiveIntensity = isDown || isSpace ? 4.5 : 1.8;
        }
      }

      // Update Engine Audio
      audioManager.updateEngineSound(this.playerSpeedKmh, isUp, isDown || isSpace, true);

      // 4. Check Collisions with Traffic Cars
      const collidedVehicle = this.trafficManager.checkCollision(this.playerX, this.playerZ, 1.9, 4.2);
      if (collidedVehicle) {
        this.triggerCrash(collidedVehicle);
      }

    } else {
      // Crash spin out animation
      this.crashTimer += delta;
      this.playerSpeedKmh = Math.max(0, this.playerSpeedKmh - 120 * delta);
      this.playerSpinOut += delta * 9;
      this.playerX += this.playerVx * delta;

      const speedMs = (this.playerSpeedKmh * 1000) / 3600;
      this.playerZ -= speedMs * delta;

      if (this.crashTimer >= 1.6) {
        this.finishCrashGameOver();
      }
    }

    // 5. Update Player Car Mesh
    if (this.playerCarHandle) {
      this.playerCarHandle.root.position.set(this.playerX, 0, this.playerZ);
      this.playerCarHandle.root.rotation.z = this.playerBodyRoll;
      this.playerCarHandle.root.rotation.x = this.playerPitch;
      this.playerCarHandle.root.rotation.y = this.playerSpinOut;

      // Animate front wheels turning and spinning
      const wheelRot = (this.playerSpeedKmh / 25) * delta * 10;
      for (const w of this.playerCarHandle.frontWheels) {
        w.rotation.x -= wheelRot;
        w.rotation.y = this.playerSteerAngle;
      }
      for (const w of this.playerCarHandle.rearWheels) {
        w.rotation.x -= wheelRot;
      }
    }

    // 6. Update Managers
    this.roadManager.update(this.playerZ, (newBiome) => {
      this.callbacks.onBiomeChange(newBiome);
      this.callbacks.onToast({
        id: `biome_${Date.now()}`,
        text: newBiome.replace('_', ' '),
        subtext: 'ENTERING NEW HIGHWAY SECTOR',
        type: 'zone',
        timestamp: Date.now(),
      });
    });

    this.trafficManager.update(delta, this.playerZ, this.playerX, this.playerSpeedKmh);

    // 7. Update Camera Following
    this.updateCamera(delta);

    // 8. Push Stats Update to React HUD
    const isNewRecord = this.distanceMeters > this.bestDistanceMeters && this.distanceMeters > 500;
    this.callbacks.onStatsUpdate({
      distanceMeters: this.distanceMeters,
      speedKmh: Math.round(this.playerSpeedKmh),
      topSpeedReachedKmh: Math.round(this.topSpeedReached),
      score: this.score,
      nearMisses: this.nearMissCount,
      combo: this.combo,
      overtakes: this.overtakeCount,
      timePlayedSeconds: Math.round(this.timePlayed),
      bestDistanceMeters: Math.max(this.bestDistanceMeters, this.distanceMeters),
      bestScore: Math.max(this.bestScore, this.score),
      isNewRecord,
    });
  }

  private updateCamera(delta: number) {
    if (!this.playerCarHandle) return;

    // Decay camera shake
    this.cameraShakeIntensity = THREE.MathUtils.lerp(this.cameraShakeIntensity, 0, delta * 4);
    const shakeX = (Math.random() - 0.5) * this.cameraShakeIntensity * (this.settings.cameraShake ? 0.4 : 0);
    const shakeY = (Math.random() - 0.5) * this.cameraShakeIntensity * (this.settings.cameraShake ? 0.4 : 0);

    // Dynamic FOV widening with speed
    const baseFov = 60;
    const speedRatio = Math.min(1.0, this.playerSpeedKmh / 240);
    const targetFov = baseFov + (speedRatio * 18);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, targetFov, delta * 6);
    this.camera.updateProjectionMatrix();

    if (this.cameraMode === 'THIRD_PERSON') {
      // Smooth Third Person Chase
      const targetX = this.playerX * 0.75 + shakeX;
      const targetY = 2.4 + (speedRatio * 0.4) + shakeY;
      const targetZ = this.playerZ + 6.8 + (speedRatio * 1.2);

      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetX, delta * 12);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, delta * 10);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, delta * 16);

      this.cameraLookTarget.set(this.playerX * 0.4, 0.9, this.playerZ - 18);
      this.camera.lookAt(this.cameraLookTarget);

    } else if (this.cameraMode === 'CHASE') {
      // Lower, tighter chase
      const targetX = this.playerX * 0.85 + shakeX;
      const targetY = 1.6 + shakeY;
      const targetZ = this.playerZ + 4.8;

      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetX, delta * 16);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetY, delta * 14);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, targetZ, delta * 18);

      this.cameraLookTarget.set(this.playerX * 0.7, 0.7, this.playerZ - 20);
      this.camera.lookAt(this.cameraLookTarget);

    } else {
      // Hood / Bumper Camera
      this.camera.position.set(this.playerX + shakeX * 0.4, 1.1 + shakeY * 0.4, this.playerZ - 0.4);
      this.cameraLookTarget.set(this.playerX, 0.9, this.playerZ - 30);
      this.camera.lookAt(this.cameraLookTarget);
    }
  }

  private updateParticles(delta: number) {
    // 1. Rain streaks following player
    if (this.rainParticles && this.rainParticles.visible) {
      const posAttr = this.rainParticles.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < this.rainCount; i++) {
        arr[i * 3 + 1] -= delta * 60; // fall down fast
        arr[i * 3 + 2] += delta * 15; // wind drag

        if (arr[i * 3 + 1] < 0) {
          arr[i * 3] = this.playerX + (Math.random() - 0.5) * 60;
          arr[i * 3 + 1] = 25 + Math.random() * 15;
          arr[i * 3 + 2] = this.playerZ + (Math.random() - 0.5) * 60;
        }
      }
      posAttr.needsUpdate = true;
    }

    // 2. High-speed lines overlay
    if (this.speedLines) {
      if (this.playerSpeedKmh > 140 && this.state === 'PLAYING' && !this.isCrashing) {
        this.speedLines.visible = true;
        this.speedLines.position.set(this.playerX, 0, this.playerZ - 10);
      } else {
        this.speedLines.visible = false;
      }
    }
  }

  private triggerCrash(hitVehicle: { x: number; z: number; type: string }) {
    if (this.isCrashing) return;
    this.isCrashing = true;
    this.crashTimer = 0;
    this.cameraShakeIntensity = 1.4;

    // Dramatic impact bounce
    this.playerVx = (this.playerX - hitVehicle.x) * 12;
    audioManager.playCrash();
    audioManager.updateEngineSound(0, false, false, false);
  }

  private finishCrashGameOver() {
    this.state = 'GAMEOVER';
    audioManager.stopMusic();

    const isNewBest = this.distanceMeters > this.bestDistanceMeters;
    if (isNewBest) {
      this.bestDistanceMeters = this.distanceMeters;
      try {
        localStorage.setItem('endless_hwy_best_dist', this.distanceMeters.toString());
      } catch {
        // Ignored
      }
      audioManager.playNewRecordFanfare();
    }

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      try {
        localStorage.setItem('endless_hwy_best_score', this.score.toString());
      } catch {
        // Ignored
      }
    }

    this.callbacks.onGameStateChange('GAMEOVER');
  }

  public getFps(): number {
    return this.fpsCounter;
  }

  public destroy() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);

    const canvas = this.renderer.domElement;
    if (canvas && canvas.parentNode) {
      canvas.parentNode.removeChild(canvas);
    }
    this.renderer.dispose();
  }
}
