import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CameraViewMode, GameState, GridCoord, MazeData, MazeSizeConfig } from '../types';
import { sound } from '../utils/audio';

interface Maze3DCanvasProps {
  mazeData: MazeData;
  mazeConfig: MazeSizeConfig;
  gameState: GameState;
  viewMode: CameraViewMode;
  inputVector: { x: number; z: number }; // normalized -1 to 1
  onMoveCountIncrement: () => void;
  onPlayerCoordChange?: (coord: GridCoord) => void;
  onExitReached: () => void;
  onCollision: () => void;
  onUpdateProximity: (normalizedDist: number) => void;
  showSolutionPath?: boolean;
}

export const Maze3DCanvas: React.FC<Maze3DCanvasProps> = ({
  mazeData,
  mazeConfig,
  gameState,
  viewMode,
  inputVector,
  onMoveCountIncrement,
  onPlayerCoordChange,
  onExitReached,
  onCollision,
  onUpdateProximity,
  showSolutionPath = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // References for animation and state
  const stateRef = useRef({
    gameState,
    viewMode,
    inputVector,
    showSolutionPath,
    playerPosition: new THREE.Vector3(),
    playerVelocity: new THREE.Vector3(),
    playerRotation: 0,
    targetRotation: 0,
    lastGridCoord: { x: 1, z: 1 },
    moveDistanceAccumulator: 0,
    hasWon: false,
    cameraShake: 0,
    introProgress: 0, // 0 to 1 for intro sweep
    victoryOrbitAngle: 0,
  });

  // Keep stateRef updated with incoming props without re-initializing WebGL
  useEffect(() => {
    stateRef.current.gameState = gameState;
    stateRef.current.viewMode = viewMode;
    stateRef.current.inputVector = inputVector;
    stateRef.current.showSolutionPath = showSolutionPath;
  }, [gameState, viewMode, inputVector, showSolutionPath]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Reset game state variables for new maze
    stateRef.current.hasWon = false;
    stateRef.current.introProgress = 0;
    stateRef.current.moveDistanceAccumulator = 0;

    const cellSize = mazeConfig.cellSize;
    const startX = (mazeData.start.x - mazeData.width / 2 + 0.5) * cellSize;
    const startZ = (mazeData.start.z - mazeData.height / 2 + 0.5) * cellSize;
    
    stateRef.current.playerPosition.set(startX, 0.45, startZ);
    stateRef.current.playerVelocity.set(0, 0, 0);
    stateRef.current.lastGridCoord = { ...mazeData.start };

    // --- THREE.JS SCENE SETUP ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x030712, 0.018);

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.replaceChildren(renderer.domElement);

    // --- LIGHTING ---
    const ambientLight = new THREE.AmbientLight(0x1a2638, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    const hemisphereLight = new THREE.HemisphereLight(0x0284c7, 0x0f172a, 0.5);
    scene.add(hemisphereLight);

    // --- PROCEDURAL FLOOR ---
    const floorWidth = (mazeData.width + 6) * cellSize;
    const floorHeight = (mazeData.height + 6) * cellSize;

    // Create custom cyber grid texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#060d1a';
    ctx.fillRect(0, 0, 512, 512);

    // Grid lines
    ctx.strokeStyle = '#0e2238';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    // Glowing cyan intersection dots
    ctx.fillStyle = '#0284c7';
    for (let x = 0; x <= 512; x += 64) {
      for (let y = 0; y <= 512; y += 64) {
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const floorTexture = new THREE.CanvasTexture(canvas);
    floorTexture.wrapS = THREE.RepeatWrapping;
    floorTexture.wrapT = THREE.RepeatWrapping;
    floorTexture.repeat.set(mazeData.width / 2, mazeData.height / 2);

    const floorGeo = new THREE.PlaneGeometry(floorWidth, floorHeight);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTexture,
      roughness: 0.4,
      metalness: 0.6,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // --- PROCEDURAL WALLS USING INSTANCED MESH (Ultra fast 60fps) ---
    let wallCount = 0;
    for (let z = 0; z < mazeData.height; z++) {
      for (let x = 0; x < mazeData.width; x++) {
        if (mazeData.grid[z][x] === 1) wallCount++;
      }
    }

    const wallHeight = 2.2;
    const wallGeo = new THREE.BoxGeometry(cellSize, wallHeight, cellSize);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x091424,
      roughness: 0.35,
      metalness: 0.85,
    });

    const instancedWalls = new THREE.InstancedMesh(wallGeo, wallMat, wallCount);
    instancedWalls.castShadow = true;
    instancedWalls.receiveShadow = true;

    // Glowing top-edge trim geometry for futuristic aesthetic
    const edgeTrimGeo = new THREE.BoxGeometry(cellSize * 0.98, 0.08, cellSize * 0.98);
    const edgeTrimMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
    });
    const instancedTrim = new THREE.InstancedMesh(edgeTrimGeo, edgeTrimMat, wallCount);

    const matrix = new THREE.Matrix4();
    const trimMatrix = new THREE.Matrix4();
    let instanceIndex = 0;

    for (let z = 0; z < mazeData.height; z++) {
      for (let x = 0; x < mazeData.width; x++) {
        if (mazeData.grid[z][x] === 1) {
          const wx = (x - mazeData.width / 2 + 0.5) * cellSize;
          const wz = (z - mazeData.height / 2 + 0.5) * cellSize;
          const wy = wallHeight / 2;

          matrix.setPosition(wx, wy, wz);
          instancedWalls.setMatrixAt(instanceIndex, matrix);

          trimMatrix.setPosition(wx, wallHeight + 0.04, wz);
          instancedTrim.setMatrixAt(instanceIndex, trimMatrix);

          instanceIndex++;
        }
      }
    }
    instancedWalls.instanceMatrix.needsUpdate = true;
    instancedTrim.instanceMatrix.needsUpdate = true;
    scene.add(instancedWalls);
    scene.add(instancedTrim);

    // --- ENTRANCE SPAWN PAD ---
    const entranceGroup = new THREE.Group();
    const padGeo = new THREE.CylinderGeometry(cellSize * 0.45, cellSize * 0.45, 0.08, 6);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.6,
      metalness: 0.9,
    });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.set(startX, 0.04, startZ);
    entranceGroup.add(padMesh);

    // Glowing ring on spawn pad
    const ringGeo = new THREE.RingGeometry(cellSize * 0.35, cellSize * 0.42, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(startX, 0.09, startZ);
    entranceGroup.add(ringMesh);
    scene.add(entranceGroup);

    // --- EXIT PORTAL ---
    const exitX = (mazeData.exit.x - mazeData.width / 2 + 0.5) * cellSize;
    const exitZ = (mazeData.exit.z - mazeData.height / 2 + 0.5) * cellSize;

    const portalGroup = new THREE.Group();
    portalGroup.position.set(exitX, 0, exitZ);

    // Base glowing ring
    const exitPadGeo = new THREE.CylinderGeometry(cellSize * 0.48, cellSize * 0.48, 0.1, 8);
    const exitPadMat = new THREE.MeshStandardMaterial({
      color: 0x4c1d95,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.8,
      metalness: 0.8,
    });
    const exitPadMesh = new THREE.Mesh(exitPadGeo, exitPadMat);
    exitPadMesh.position.y = 0.05;
    portalGroup.add(exitPadMesh);

    // Swirling portal energy core
    const coreGeo = new THREE.OctahedronGeometry(0.55, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0xd946ef,
      emissiveIntensity: 1.5,
      roughness: 0.1,
      metalness: 0.5,
      wireframe: false,
    });
    const portalCore = new THREE.Mesh(coreGeo, coreMat);
    portalCore.position.y = 1.1;
    portalGroup.add(portalCore);

    // Torus outer energy rings
    const torusGeo1 = new THREE.TorusGeometry(0.9, 0.04, 16, 64);
    const torusMat1 = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const torusMesh1 = new THREE.Mesh(torusGeo1, torusMat1);
    torusMesh1.position.y = 1.1;
    portalGroup.add(torusMesh1);

    const torusGeo2 = new THREE.TorusGeometry(0.72, 0.035, 16, 64);
    const torusMat2 = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
    const torusMesh2 = new THREE.Mesh(torusGeo2, torusMat2);
    torusMesh2.position.y = 1.1;
    portalGroup.add(torusMesh2);

    // Vertical holographic beacon beam
    const beamGeo = new THREE.CylinderGeometry(0.18, 0.4, 18, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.y = 9;
    portalGroup.add(beamMesh);

    // Dynamic light at the exit
    const exitLight = new THREE.PointLight(0xa855f7, 2.5, cellSize * 5);
    exitLight.position.y = 1.2;
    portalGroup.add(exitLight);

    scene.add(portalGroup);

    // --- PLAYER AVATAR (CYBER DRONE / ORB) ---
    const playerGroup = new THREE.Group();
    playerGroup.position.copy(stateRef.current.playerPosition);

    // Glowing core sphere
    const playerCoreGeo = new THREE.SphereGeometry(0.28, 32, 32);
    const playerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x00f0ff,
      emissiveIntensity: 1.8,
      roughness: 0.2,
      metalness: 0.8,
    });
    const playerCoreMesh = new THREE.Mesh(playerCoreGeo, playerCoreMat);
    playerGroup.add(playerCoreMesh);

    // Outer gyro rings
    const ring1Geo = new THREE.TorusGeometry(0.42, 0.025, 16, 32);
    const ring1Mat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x00f0ff,
      emissiveIntensity: 0.5,
      metalness: 0.9,
    });
    const playerRing1 = new THREE.Mesh(ring1Geo, ring1Mat);
    playerGroup.add(playerRing1);

    const ring2Geo = new THREE.TorusGeometry(0.36, 0.02, 16, 32);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const playerRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
    playerGroup.add(playerRing2);

    // Player ground shadow / projection ring
    const shadowGeo = new THREE.RingGeometry(0.1, 0.35, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.42;
    playerGroup.add(shadowMesh);

    // Player point light illuminating surrounding walls
    const playerLight = new THREE.PointLight(0x00f0ff, 2.2, cellSize * 3.5);
    playerLight.position.y = 0.2;
    playerGroup.add(playerLight);

    scene.add(playerGroup);

    // --- AMBIENT PARTICLES (CYBER EMBERS) ---
    const particleCount = Math.min(250, mazeData.width * mazeData.height * 2);
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleVelocities: { x: number; y: number; z: number }[] = [];

    const halfW = (mazeData.width * cellSize) / 2;
    const halfH = (mazeData.height * cellSize) / 2;

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * halfW * 2;
      particlePositions[i * 3 + 1] = Math.random() * 2.5;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * halfH * 2;
      particleVelocities.push({
        x: (Math.random() - 0.5) * 0.005,
        y: 0.002 + Math.random() * 0.006,
        z: (Math.random() - 0.5) * 0.005,
      });
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.08,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    // --- SOLUTION PATH VISUALIZER (Optional Guide / Post-Game) ---
    let solutionLine: THREE.Line | null = null;
    if (mazeData.solutionPath && mazeData.solutionPath.length > 0) {
      const points: THREE.Vector3[] = [];
      mazeData.solutionPath.forEach((coord) => {
        const px = (coord.x - mazeData.width / 2 + 0.5) * cellSize;
        const pz = (coord.z - mazeData.height / 2 + 0.5) * cellSize;
        points.push(new THREE.Vector3(px, 0.12, pz));
      });
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.5,
        linewidth: 2,
      });
      solutionLine = new THREE.Line(lineGeo, lineMat);
      solutionLine.visible = showSolutionPath;
      scene.add(solutionLine);
    }

    // Set initial camera position
    camera.position.set(startX, 18, startZ + 12);
    camera.lookAt(startX, 0, startZ);

    // --- KEYBOARD CONTROLS LISTENERS ---
    const keyState = {
      w: false,
      a: false,
      s: false,
      d: false,
      ArrowUp: false,
      ArrowLeft: false,
      ArrowDown: false,
      ArrowRight: false,
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      if (key in keyState) {
        keyState[key as keyof typeof keyState] = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key;
      if (key in keyState) {
        keyState[key as keyof typeof keyState] = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // --- RESIZE HANDLER ---
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // --- COLLISION HELPER ---
    // Converts 3D world coordinates to maze grid index
    const worldToGrid = (wx: number, wz: number): GridCoord => {
      const gx = Math.round(wx / cellSize + mazeData.width / 2 - 0.5);
      const gz = Math.round(wz / cellSize + mazeData.height / 2 - 0.5);
      return { x: gx, z: gz };
    };

    const isWall = (gx: number, gz: number): boolean => {
      if (gx < 0 || gx >= mazeData.width || gz < 0 || gz >= mazeData.height) return true;
      return mazeData.grid[gz][gx] === 1;
    };

    // Continuous collision check with sliding against walls
    const playerRadius = 0.38; // collision bounds
    const checkAndResolveCollisions = (
      pos: THREE.Vector3,
      vel: THREE.Vector3,
      dt: number
    ): boolean => {
      let collided = false;
      const newPos = pos.clone().add(vel.clone().multiplyScalar(dt));

      // Check collision in X axis
      const candidateX = new THREE.Vector3(newPos.x, pos.y, pos.z);
      const testXMin = worldToGrid(candidateX.x - playerRadius, candidateX.z);
      const testXMax = worldToGrid(candidateX.x + playerRadius, candidateX.z);

      if (isWall(testXMin.x, testXMin.z) || isWall(testXMax.x, testXMax.z)) {
        vel.x = 0;
        collided = true;
      } else {
        pos.x = candidateX.x;
      }

      // Check collision in Z axis
      const candidateZ = new THREE.Vector3(pos.x, pos.y, newPos.z);
      const testZMin = worldToGrid(candidateZ.x, candidateZ.z - playerRadius);
      const testZMax = worldToGrid(candidateZ.x, candidateZ.z + playerRadius);

      if (isWall(testZMin.x, testZMin.z) || isWall(testZMax.x, testZMax.z)) {
        vel.z = 0;
        collided = true;
      } else {
        pos.z = candidateZ.z;
      }

      return collided;
    };

    // --- MAIN ANIMATION / RENDER LOOP ---
    let animationFrameId: number;
    let lastTime = performance.now();
    let collisionDebounce = 0;

    const animate = (currentTime: number) => {
      animationFrameId = requestAnimationFrame(animate);

      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      const currentGameState = stateRef.current.gameState;
      const currentViewMode = stateRef.current.viewMode;
      const currentInput = stateRef.current.inputVector;

      if (solutionLine) {
        solutionLine.visible = stateRef.current.showSolutionPath;
      }

      // Animate Exit Portal visuals
      const time = currentTime * 0.001;
      torusMesh1.rotation.x = time * 1.5;
      torusMesh1.rotation.y = time * 2.0;
      torusMesh2.rotation.y = -time * 1.8;
      torusMesh2.rotation.z = time * 1.2;
      portalCore.rotation.y = time * 1.2;
      portalCore.rotation.x = time * 0.8;
      portalCore.position.y = 1.1 + Math.sin(time * 3) * 0.12;
      exitLight.intensity = 2.2 + Math.sin(time * 4) * 0.7;

      // Animate Ambient particles
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += particleVelocities[i].y;
        positions[i * 3] += particleVelocities[i].x;
        positions[i * 3 + 2] += particleVelocities[i].z;

        if (positions[i * 3 + 1] > 2.8) {
          positions[i * 3 + 1] = 0.1;
        }
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Animate Player Drone idle hover & rings
      playerRing1.rotation.x = time * 2.5;
      playerRing1.rotation.y = time * 1.5;
      playerRing2.rotation.y = -time * 2.0;
      playerRing2.rotation.z = time * 1.8;
      playerCoreMesh.position.y = Math.sin(time * 4) * 0.05;

      // --- GAMEPLAY MOVEMENT LOGIC ---
      if (currentGameState === 'playing' && !stateRef.current.hasWon) {
        // Collect keyboard input
        let kx = 0;
        let kz = 0;
        if (keyState.w || keyState.ArrowUp) kz -= 1;
        if (keyState.s || keyState.ArrowDown) kz += 1;
        if (keyState.a || keyState.ArrowLeft) kx -= 1;
        if (keyState.d || keyState.ArrowRight) kx += 1;

        // Combine with virtual joystick input
        let moveX = kx + currentInput.x;
        let moveZ = kz + currentInput.z;

        const moveLength = Math.sqrt(moveX * moveX + moveZ * moveZ);
        if (moveLength > 1) {
          moveX /= moveLength;
          moveZ /= moveLength;
        }

        // Apply acceleration & deceleration
        const maxSpeed = 6.2; // units per second
        const accel = 35.0;
        const friction = 22.0;

        const targetVx = moveX * maxSpeed;
        const targetVz = moveZ * maxSpeed;

        const vel = stateRef.current.playerVelocity;
        vel.x = THREE.MathUtils.damp(vel.x, targetVx, accel, dt);
        vel.z = THREE.MathUtils.damp(vel.z, targetVz, accel, dt);

        if (Math.abs(moveX) < 0.05) {
          vel.x = THREE.MathUtils.damp(vel.x, 0, friction, dt);
        }
        if (Math.abs(moveZ) < 0.05) {
          vel.z = THREE.MathUtils.damp(vel.z, 0, friction, dt);
        }

        const currentSpeed = Math.sqrt(vel.x * vel.x + vel.z * vel.z);

        // Perform collision resolution
        const pos = stateRef.current.playerPosition;
        const collided = checkAndResolveCollisions(pos, vel, dt);

        if (collided && currentSpeed > 1.8 && currentTime > collisionDebounce) {
          collisionDebounce = currentTime + 300;
          sound.playWallCollision();
          stateRef.current.cameraShake = 0.22;
          onCollision();
        }

        // Drone tilt in direction of movement
        if (currentSpeed > 0.2) {
          stateRef.current.targetRotation = Math.atan2(vel.x, vel.z);
          playerGroup.rotation.z = THREE.MathUtils.damp(
            playerGroup.rotation.z,
            -vel.x * 0.08,
            12,
            dt
          );
          playerGroup.rotation.x = THREE.MathUtils.damp(
            playerGroup.rotation.x,
            vel.z * 0.08,
            12,
            dt
          );
        } else {
          playerGroup.rotation.z = THREE.MathUtils.damp(playerGroup.rotation.z, 0, 10, dt);
          playerGroup.rotation.x = THREE.MathUtils.damp(playerGroup.rotation.x, 0, 10, dt);
        }

        playerGroup.position.copy(pos);

        // Check grid coordinate change for Move Counter & Step Sound
        const currentCoord = worldToGrid(pos.x, pos.z);
        if (
          currentCoord.x !== stateRef.current.lastGridCoord.x ||
          currentCoord.z !== stateRef.current.lastGridCoord.z
        ) {
          stateRef.current.lastGridCoord = currentCoord;
          stateRef.current.moveDistanceAccumulator += 1;
          onMoveCountIncrement();
          onPlayerCoordChange?.(currentCoord);
          sound.playMoveStep();
        }

        // Distance to exit for proximity audio & win check
        const distToExit = Math.sqrt(
          Math.pow(pos.x - exitX, 2) + Math.pow(pos.z - exitZ, 2)
        );
        const maxPossibleDist = Math.sqrt(
          Math.pow(mazeData.width * cellSize, 2) + Math.pow(mazeData.height * cellSize, 2)
        );
        onUpdateProximity(distToExit / maxPossibleDist);

        // Check if player reached the exit portal
        if (distToExit < cellSize * 0.48) {
          stateRef.current.hasWon = true;
          sound.playVictoryFanfare();
          onExitReached();
        }
      }

      // --- CAMERA TRACKING & SMOOTHING ---
      const pPos = stateRef.current.playerPosition;
      let targetCamPos = new THREE.Vector3();
      let targetLookAt = new THREE.Vector3(pPos.x, 0.4, pPos.z);

      // Camera shake decay
      if (stateRef.current.cameraShake > 0) {
        stateRef.current.cameraShake = Math.max(0, stateRef.current.cameraShake - dt * 2.0);
      }
      const shakeX = (Math.random() - 0.5) * stateRef.current.cameraShake;
      const shakeZ = (Math.random() - 0.5) * stateRef.current.cameraShake;

      if (stateRef.current.hasWon || currentGameState === 'completed') {
        // Victory celebration camera orbit
        stateRef.current.victoryOrbitAngle += dt * 0.8;
        const orbitRadius = cellSize * 2.8;
        targetCamPos.set(
          exitX + Math.cos(stateRef.current.victoryOrbitAngle) * orbitRadius,
          4.5,
          exitZ + Math.sin(stateRef.current.victoryOrbitAngle) * orbitRadius
        );
        targetLookAt.set(exitX, 1.2, exitZ);
        camera.position.lerp(targetCamPos, 0.06);
        camera.lookAt(targetLookAt);
      } else if (currentGameState === 'start') {
        // Cinematic slow intro panoramic hover over maze
        stateRef.current.introProgress += dt * 0.2;
        const introRadius = (mazeData.width * cellSize * 0.7);
        targetCamPos.set(
          Math.cos(stateRef.current.introProgress) * introRadius,
          mazeData.width * 1.3,
          Math.sin(stateRef.current.introProgress) * introRadius
        );
        targetLookAt.set(0, 0, 0);
        camera.position.lerp(targetCamPos, 0.05);
        camera.lookAt(targetLookAt);
      } else {
        // Active gameplay camera modes
        const leadX = stateRef.current.playerVelocity.x * 0.25;
        const leadZ = stateRef.current.playerVelocity.z * 0.25;

        if (currentViewMode === 'isometric') {
          const camHeight = 9.5;
          const camOffsetZ = 8.0;
          targetCamPos.set(pPos.x + leadX + shakeX, camHeight, pPos.z + camOffsetZ + leadZ + shakeZ);
          targetLookAt.set(pPos.x + leadX, 0.3, pPos.z + leadZ);
        } else if (currentViewMode === 'topdown') {
          const camHeight = 14.0;
          targetCamPos.set(pPos.x + leadX + shakeX, camHeight, pPos.z + leadZ + 0.1 + shakeZ);
          targetLookAt.set(pPos.x + leadX, 0, pPos.z + leadZ);
        } else {
          // firstperson / over-the-shoulder close follow
          const camHeight = 2.2;
          const camOffsetZ = 3.2;
          targetCamPos.set(pPos.x + leadX + shakeX, camHeight, pPos.z + camOffsetZ + leadZ + shakeZ);
          targetLookAt.set(pPos.x + leadX, 0.8, pPos.z - 4 + leadZ);
        }

        camera.position.lerp(targetCamPos, 0.08);
        camera.lookAt(targetLookAt);
      }

      renderer.render(scene, camera);
    };

    animationFrameId = requestAnimationFrame(animate);

    // --- CLEANUP ---
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      resizeObserver.disconnect();

      // Dispose Three.js scene assets
      scene.clear();
      floorGeo.dispose();
      floorMat.dispose();
      wallGeo.dispose();
      wallMat.dispose();
      edgeTrimGeo.dispose();
      edgeTrimMat.dispose();
      padGeo.dispose();
      padMat.dispose();
      exitPadGeo.dispose();
      exitPadMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      torusGeo1.dispose();
      torusMat1.dispose();
      torusGeo2.dispose();
      torusMat2.dispose();
      beamGeo.dispose();
      beamMat.dispose();
      playerCoreGeo.dispose();
      playerCoreMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, [mazeData, mazeConfig]);

  return (
    <div
      ref={containerRef}
      id="maze-3d-canvas-container"
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden touch-none"
    />
  );
};
