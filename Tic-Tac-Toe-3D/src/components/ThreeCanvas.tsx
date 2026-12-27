import React, { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { BoardState, CellValue, Player, WinResult } from '../types';
import { CELL_OFFSET, getCellPosition } from '../utils/gameLogic';

interface ThreeCanvasProps {
  board: BoardState;
  onCellClick: (index: number) => void;
  hoveredCell: number | null;
  setHoveredCell: (index: number | null) => void;
  currentPlayer: Player;
  isAiThinking: boolean;
  gameStatus: 'idle' | 'playing' | 'won' | 'draw';
  winResult: WinResult | null;
  viewMode: 'landing' | 'game';
}

interface AnimatedPiece {
  index: number;
  player: Player;
  group: THREE.Group;
  currentY: number;
  targetY: number;
  velocity: number;
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  targetRotationX: number;
  targetRotationY: number;
  targetRotationZ: number;
  scale: number;
  isLanded: boolean;
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  board,
  onCellClick,
  hoveredCell,
  setHoveredCell,
  currentPlayer,
  isAiThinking,
  gameStatus,
  winResult,
  viewMode,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const cursorLightRef = useRef<THREE.PointLight | null>(null);

  // Cell interactive meshes (for raycasting)
  const cellPlatesRef = useRef<THREE.Mesh[]>([]);
  const animatedPiecesRef = useRef<Map<number, AnimatedPiece>>(new Map());
  const ghostPieceRef = useRef<THREE.Group | null>(null);
  const winningLineMeshRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);

  // Mouse & Parallax tracking
  const mousePosRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  // Keep latest props in refs for animation loop
  const stateRef = useRef({
    board,
    hoveredCell,
    currentPlayer,
    isAiThinking,
    gameStatus,
    winResult,
    viewMode,
  });

  useEffect(() => {
    stateRef.current = {
      board,
      hoveredCell,
      currentPlayer,
      isAiThinking,
      gameStatus,
      winResult,
      viewMode,
    };
  }, [board, hoveredCell, currentPlayer, isAiThinking, gameStatus, winResult, viewMode]);

  // Create 3D X Mesh
  const createXGeometry = useCallback((): THREE.BufferGeometry => {
    const shape = new THREE.Shape();
    const w = 0.15; // bar half-width
    const len = 0.44; // bar length
    const r = 0.04; // corner radius

    // Create a 2D cross shape
    shape.moveTo(-len, -w);
    shape.lineTo(-w, -w);
    shape.lineTo(-w, -len);
    shape.lineTo(w, -len);
    shape.lineTo(w, -w);
    shape.lineTo(len, -w);
    shape.lineTo(len, w);
    shape.lineTo(w, w);
    shape.lineTo(w, len);
    shape.lineTo(-w, len);
    shape.lineTo(-w, w);
    shape.lineTo(-len, w);
    shape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelOffset: 0,
      bevelSegments: 4,
    };

    const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geom.center();
    // Rotate so it lays flat facing up
    geom.rotateX(-Math.PI / 2);
    geom.rotateY(Math.PI / 4); // 45 degree tilt for clean X
    return geom;
  }, []);

  // Create 3D O Mesh
  const createOGeometry = useCallback((): THREE.BufferGeometry => {
    // Torus geometry rotated horizontally
    const geom = new THREE.TorusGeometry(0.42, 0.13, 30, 64);
    geom.rotateX(Math.PI / 2);
    return geom;
  }, []);

  // Materials
  const materialsRef = useRef<{
    xMaterial: THREE.MeshPhysicalMaterial;
    oMaterial: THREE.MeshPhysicalMaterial;
    xGhostMaterial: THREE.MeshPhysicalMaterial;
    oGhostMaterial: THREE.MeshPhysicalMaterial;
    xWinMaterial: THREE.MeshPhysicalMaterial;
    oWinMaterial: THREE.MeshPhysicalMaterial;
  } | null>(null);

  const initMaterials = useCallback(() => {
    if (materialsRef.current) return materialsRef.current;

    // Piece X: Electric Cyan / Sapphire metallic finish
    const xMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#00d2ff'),
      emissive: new THREE.Color('#005588'),
      emissiveIntensity: 0.25,
      metalness: 0.85,
      roughness: 0.18,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
    });

    // Piece O: Champagne Amber / Titanium Gold metallic finish
    const oMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffb03a'),
      emissive: new THREE.Color('#884400'),
      emissiveIntensity: 0.25,
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    });

    // Ghost Preview Materials
    const xGhostMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#00e5ff'),
      emissive: new THREE.Color('#00a2ff'),
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.45,
      roughness: 0.2,
      metalness: 0.5,
    });

    const oGhostMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffc857'),
      emissive: new THREE.Color('#ff9100'),
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.45,
      roughness: 0.2,
      metalness: 0.5,
    });

    // High-energy Winning Glowing Materials
    const xWinMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#38ef7d'),
      emissive: new THREE.Color('#11998e'),
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1.0,
    });

    const oWinMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ff758c'),
      emissive: new THREE.Color('#ff7eb3'),
      emissiveIntensity: 0.9,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1.0,
    });

    materialsRef.current = {
      xMaterial,
      oMaterial,
      xGhostMaterial,
      oGhostMaterial,
      xWinMaterial,
      oWinMaterial,
    };

    return materialsRef.current;
  }, []);

  // Main Scene Setup
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color('#08090d');
    scene.fog = new THREE.FogExp2('#08090d', 0.038);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 7.2, 7.8);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const materials = initMaterials();

    // 4. Lighting Rig
    const ambientLight = new THREE.AmbientLight('#2a3040', 1.8);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight('#f0f5ff', 3.2);
    mainLight.position.set(5, 10, 6);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.width = 2048;
    mainLight.shadow.mapSize.height = 2048;
    mainLight.shadow.camera.near = 0.5;
    mainLight.shadow.camera.far = 25;
    mainLight.shadow.camera.left = -5;
    mainLight.shadow.camera.right = 5;
    mainLight.shadow.camera.top = 5;
    mainLight.shadow.camera.bottom = -5;
    mainLight.shadow.bias = -0.0001;
    scene.add(mainLight);

    const rimLight = new THREE.DirectionalLight('#00d2ff', 1.2);
    rimLight.position.set(-6, 4, -6);
    scene.add(rimLight);

    const warmBounceLight = new THREE.DirectionalLight('#ff9944', 0.8);
    warmBounceLight.position.set(6, 2, -4);
    scene.add(warmBounceLight);

    // Cursor dynamic point light for interactive surface glints
    const cursorLight = new THREE.PointLight('#60a5fa', 2.0, 8);
    cursorLight.position.set(0, 2.5, 0);
    scene.add(cursorLight);
    cursorLightRef.current = cursorLight;

    // 5. Build 3D Board Pedestal
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);
    boardGroupRef.current = boardGroup;

    // Outer Beveled Base Plinth
    const baseShape = new THREE.Shape();
    const bSize = 2.45;
    const bRadius = 0.35;
    baseShape.moveTo(-bSize + bRadius, -bSize);
    baseShape.lineTo(bSize - bRadius, -bSize);
    baseShape.quadraticCurveTo(bSize, -bSize, bSize, -bSize + bRadius);
    baseShape.lineTo(bSize, bSize - bRadius);
    baseShape.quadraticCurveTo(bSize, bSize, bSize - bRadius, bSize);
    baseShape.lineTo(-bSize + bRadius, bSize);
    baseShape.quadraticCurveTo(-bSize, bSize, -bSize, bSize - bRadius);
    baseShape.lineTo(-bSize, -bSize + bRadius);
    baseShape.quadraticCurveTo(-bSize, -bSize, -bSize + bRadius, -bSize);

    const baseExtrude = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 5,
    });
    baseExtrude.rotateX(Math.PI / 2);
    baseExtrude.center();

    const baseMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#141722'),
      metalness: 0.75,
      roughness: 0.32,
      clearcoat: 0.3,
      reflectivity: 0.6,
    });

    const baseMesh = new THREE.Mesh(baseExtrude, baseMaterial);
    baseMesh.position.y = -0.22;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    boardGroup.add(baseMesh);

    // Board Rim Trim (Glowing subtle perimeter)
    const rimGeom = new THREE.RingGeometry(2.35, 2.48, 64);
    rimGeom.rotateX(-Math.PI / 2);
    const rimMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#22314d'),
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const rimMesh = new THREE.Mesh(rimGeom, rimMat);
    rimMesh.position.y = 0.01;
    boardGroup.add(rimMesh);

    // 9 Cell Plates & Recessed Wells
    const cellPlates: THREE.Mesh[] = [];
    const wellSize = 1.34;
    const wellRadius = 0.16;

    const cellShape = new THREE.Shape();
    cellShape.moveTo(-wellSize / 2 + wellRadius, -wellSize / 2);
    cellShape.lineTo(wellSize / 2 - wellRadius, -wellSize / 2);
    cellShape.quadraticCurveTo(wellSize / 2, -wellSize / 2, wellSize / 2, -wellSize / 2 + wellRadius);
    cellShape.lineTo(wellSize / 2, wellSize / 2 - wellRadius);
    cellShape.quadraticCurveTo(wellSize / 2, wellSize / 2, wellSize / 2 - wellRadius, wellSize / 2);
    cellShape.lineTo(-wellSize / 2 + wellRadius, wellSize / 2);
    cellShape.quadraticCurveTo(-wellSize / 2, wellSize / 2, -wellSize / 2, wellSize / 2 - wellRadius);
    cellShape.lineTo(-wellSize / 2, -wellSize / 2 + wellRadius);
    cellShape.quadraticCurveTo(-wellSize / 2, -wellSize / 2, -wellSize / 2 + wellRadius, -wellSize / 2);

    const cellExtrude = new THREE.ExtrudeGeometry(cellShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
    });
    cellExtrude.rotateX(Math.PI / 2);
    cellExtrude.center();

    for (let i = 0; i < 9; i++) {
      const [cx, , cz] = getCellPosition(i);

      // Plate mesh (interactive well surface)
      const plateMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#191d2c'),
        emissive: new THREE.Color('#0d121c'),
        emissiveIntensity: 0.2,
        metalness: 0.65,
        roughness: 0.35,
        clearcoat: 0.4,
      });

      const plateMesh = new THREE.Mesh(cellExtrude.clone(), plateMat);
      plateMesh.position.set(cx, 0.02, cz);
      plateMesh.receiveShadow = true;
      plateMesh.castShadow = true;
      plateMesh.userData = { cellIndex: i };

      // Inner subtle border highlight
      const innerLineGeom = new THREE.EdgesGeometry(cellExtrude);
      const innerLineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color('#2d374d'),
        transparent: true,
        opacity: 0.4,
      });
      const innerLine = new THREE.LineSegments(innerLineGeom, innerLineMat);
      plateMesh.add(innerLine);

      boardGroup.add(plateMesh);
      cellPlates.push(plateMesh);
    }
    cellPlatesRef.current = cellPlates;

    // Floor Shadow Catcher & Reflection Plane
    const floorGeo = new THREE.PlaneGeometry(35, 35);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#08090d'),
      roughness: 0.65,
      metalness: 0.4,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.38;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Subtle Atmospheric Floating Dust Particles
    const particleCount = 140;
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 18;
      particlePositions[i + 1] = Math.random() * 8 - 1;
      particlePositions[i + 2] = (Math.random() - 0.5) * 18;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: new THREE.Color('#7890cd'),
      size: 0.05,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particlesRef.current = particles;

    // Ghost piece container for empty-cell hover preview
    const ghostGroup = new THREE.Group();
    ghostGroup.visible = false;
    scene.add(ghostGroup);
    ghostPieceRef.current = ghostGroup;

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;

      // Adjust camera distance for mobile screens
      const isMobile = w < 640;
      const isTablet = w >= 640 && w < 1024;

      if (isMobile) {
        cameraRef.current.fov = 48;
      } else if (isTablet) {
        cameraRef.current.fov = 44;
      } else {
        cameraRef.current.fov = 40;
      }

      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    // 6. Animation Frame Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsedTime = clock.getElapsedTime();
      const {
        board: curBoard,
        hoveredCell: curHover,
        currentPlayer: curPlayer,
        gameStatus: curStatus,
        viewMode: curView,
        winResult: curWin,
      } = stateRef.current;

      // Smooth mouse parallax damping
      const isMobile = window.innerWidth < 640;
      const parallaxMultiplier = isMobile ? 0.03 : 0.12;

      mousePosRef.current.x += (mousePosRef.current.targetX - mousePosRef.current.x) * 0.06;
      mousePosRef.current.y += (mousePosRef.current.targetY - mousePosRef.current.y) * 0.06;

      // Camera Positioning & Smooth View Transition
      if (cameraRef.current) {
        let targetCamX = 0;
        let targetCamY = 6.6;
        let targetCamZ = 6.4;

        if (curView === 'landing') {
          // Cinematic sweeping overview
          targetCamX = Math.sin(elapsedTime * 0.25) * 1.5 + mousePosRef.current.x * 0.5;
          targetCamY = 6.8 + Math.cos(elapsedTime * 0.2) * 0.4;
          targetCamZ = 7.4 + mousePosRef.current.y * 0.5;
        } else {
          // Focused active gameplay perspective with subtle responsive parallax
          targetCamX = mousePosRef.current.x * parallaxMultiplier * 2.5;
          targetCamY = 6.4 + mousePosRef.current.y * parallaxMultiplier * 1.5;
          targetCamZ = isMobile ? 7.6 : 6.3;
        }

        cameraRef.current.position.x += (targetCamX - cameraRef.current.position.x) * 0.05;
        cameraRef.current.position.y += (targetCamY - cameraRef.current.position.y) * 0.05;
        cameraRef.current.position.z += (targetCamZ - cameraRef.current.position.z) * 0.05;
        cameraRef.current.lookAt(0, 0.1, 0);
      }

      // Board subtle dynamic tilt
      if (boardGroupRef.current) {
        if (curView === 'landing') {
          // Slow cinematic orbit tilt
          boardGroupRef.current.rotation.y = elapsedTime * 0.15;
          boardGroupRef.current.rotation.x = Math.sin(elapsedTime * 0.3) * 0.05;
        } else {
          const targetRotX = mousePosRef.current.y * parallaxMultiplier * 0.6;
          const targetRotY = mousePosRef.current.x * parallaxMultiplier * 0.8;
          boardGroupRef.current.rotation.x += (targetRotX - boardGroupRef.current.rotation.x) * 0.08;
          boardGroupRef.current.rotation.y += (targetRotY - boardGroupRef.current.rotation.y) * 0.08;
          boardGroupRef.current.rotation.z += (0 - boardGroupRef.current.rotation.z) * 0.08;
        }
      }

      // Dynamic cursor light follows mouse over board
      if (cursorLightRef.current && cameraRef.current) {
        const targetLightX = mousePosRef.current.x * 3.5;
        const targetLightZ = mousePosRef.current.y * 3.5;
        cursorLightRef.current.position.x += (targetLightX - cursorLightRef.current.position.x) * 0.1;
        cursorLightRef.current.position.z += (targetLightZ - cursorLightRef.current.position.z) * 0.1;
      }

      // Animate subtle particle stars
      if (particlesRef.current) {
        particlesRef.current.rotation.y = elapsedTime * 0.03;
      }

      // Animate Placed 3D Pieces (Falling / Settling Physics)
      animatedPiecesRef.current.forEach((piece) => {
        if (!piece.isLanded) {
          piece.velocity += 18.0 * delta; // gravity acceleration
          piece.currentY -= piece.velocity * delta;

          // Rotation alignment during drop
          piece.rotationX += (piece.targetRotationX - piece.rotationX) * 0.15;
          piece.rotationY += (piece.targetRotationY - piece.rotationY) * 0.15;
          piece.rotationZ += (piece.targetRotationZ - piece.rotationZ) * 0.15;

          if (piece.currentY <= piece.targetY) {
            piece.currentY = piece.targetY;
            if (piece.velocity > 1.2) {
              // Bouncy bounce settling
              piece.velocity = -piece.velocity * 0.32;
            } else {
              piece.velocity = 0;
              piece.isLanded = true;
              piece.rotationX = piece.targetRotationX;
              piece.rotationY = piece.targetRotationY;
              piece.rotationZ = piece.targetRotationZ;
            }
          }
        }

        // Winning levitation & glow oscillation
        const isWinningPiece =
          curStatus === 'won' && curWin?.line && curWin.line.includes(piece.index);

        if (isWinningPiece) {
          const hoverOffset = Math.sin(elapsedTime * 5 + piece.index * 1.5) * 0.08 + 0.18;
          piece.group.position.y = piece.targetY + hoverOffset;
          piece.group.rotation.y += delta * 1.8;
        } else {
          piece.group.position.y = piece.currentY;
          piece.group.rotation.x = piece.rotationX;
          piece.group.rotation.y = piece.rotationY;
          piece.group.rotation.z = piece.rotationZ;
        }
      });

      // Cell Hover Highlights
      cellPlatesRef.current.forEach((plate, idx) => {
        const mat = plate.material as THREE.MeshPhysicalMaterial;
        const isOccupied = curBoard[idx] !== null;
        const isHovered = curHover === idx && !isOccupied && curStatus === 'playing';

        if (isHovered) {
          // Illuminating lift effect
          mat.emissive.set(curPlayer === 'X' ? '#0077aa' : '#995500');
          mat.emissiveIntensity = 0.55 + Math.sin(elapsedTime * 8) * 0.15;
          plate.position.y += (0.07 - plate.position.y) * 0.2;
        } else {
          const isWinningCell =
            curStatus === 'won' && curWin?.line && curWin.line.includes(idx);
          if (isWinningCell) {
            mat.emissive.set(curWin.winner === 'X' ? '#00ddaa' : '#ff7700');
            mat.emissiveIntensity = 0.7 + Math.sin(elapsedTime * 6) * 0.2;
            plate.position.y += (0.05 - plate.position.y) * 0.1;
          } else {
            mat.emissive.set('#0d121c');
            mat.emissiveIntensity = 0.2;
            plate.position.y += (0.02 - plate.position.y) * 0.15;
          }
        }
      });

      // Ghost Preview for Hovered Empty Cell
      if (ghostPieceRef.current) {
        if (
          curHover !== null &&
          curBoard[curHover] === null &&
          curStatus === 'playing' &&
          !stateRef.current.isAiThinking
        ) {
          const [gx, , gz] = getCellPosition(curHover);
          ghostPieceRef.current.position.set(
            gx,
            0.28 + Math.sin(elapsedTime * 5) * 0.05,
            gz
          );
          ghostPieceRef.current.rotation.y = elapsedTime * 1.5;
          ghostPieceRef.current.visible = true;
        } else {
          ghostPieceRef.current.visible = false;
        }
      }

      // Render Scene
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current && container.contains(rendererRef.current.domElement)) {
        container.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, [createOGeometry, createXGeometry, initMaterials]);

  // Synchronize 3D Pieces with Board State
  useEffect(() => {
    if (!boardGroupRef.current) return;
    const boardGroup = boardGroupRef.current;
    const materials = initMaterials();

    // Check which pieces need to be created or removed
    for (let i = 0; i < 9; i++) {
      const val = board[i];
      const existing = animatedPiecesRef.current.get(i);

      if (val && !existing) {
        // Create new piece and spawn falling drop animation
        const pieceGroup = new THREE.Group();
        const [x, , z] = getCellPosition(i);
        const targetY = 0.14;
        const startY = 3.8; // drop from above

        let mesh: THREE.Mesh;
        if (val === 'X') {
          const geom = createXGeometry();
          mesh = new THREE.Mesh(geom, materials.xMaterial);
        } else {
          const geom = createOGeometry();
          mesh = new THREE.Mesh(geom, materials.oMaterial);
        }

        mesh.castShadow = true;
        mesh.receiveShadow = true;
        pieceGroup.add(mesh);

        pieceGroup.position.set(x, startY, z);
        boardGroup.add(pieceGroup);

        const anim: AnimatedPiece = {
          index: i,
          player: val,
          group: pieceGroup,
          currentY: startY,
          targetY,
          velocity: -0.5,
          rotationX: (Math.random() - 0.5) * 0.8,
          rotationY: (Math.random() - 0.5) * 1.5,
          rotationZ: (Math.random() - 0.5) * 0.8,
          targetRotationX: 0,
          targetRotationY: 0,
          targetRotationZ: 0,
          scale: 1,
          isLanded: false,
        };

        animatedPiecesRef.current.set(i, anim);
      } else if (!val && existing) {
        // Remove piece (on board reset)
        boardGroup.remove(existing.group);
        existing.group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const m = obj as THREE.Mesh;
            m.geometry.dispose();
          }
        });
        animatedPiecesRef.current.delete(i);
      }
    }
  }, [board, createOGeometry, createXGeometry, initMaterials]);

  // Update Ghost Preview geometry when current player or hover changes
  useEffect(() => {
    if (!ghostPieceRef.current) return;
    const ghostGroup = ghostPieceRef.current;
    const materials = initMaterials();

    // Clear previous ghost children
    while (ghostGroup.children.length > 0) {
      const child = ghostGroup.children[0] as THREE.Mesh;
      ghostGroup.remove(child);
      if (child.geometry) child.geometry.dispose();
    }

    if (currentPlayer === 'X') {
      const geom = createXGeometry();
      const ghostMesh = new THREE.Mesh(geom, materials.xGhostMaterial);
      ghostMesh.scale.set(0.9, 0.9, 0.9);
      ghostGroup.add(ghostMesh);
    } else {
      const geom = createOGeometry();
      const ghostMesh = new THREE.Mesh(geom, materials.oGhostMaterial);
      ghostMesh.scale.set(0.9, 0.9, 0.9);
      ghostGroup.add(ghostMesh);
    }
  }, [currentPlayer, createOGeometry, createXGeometry, initMaterials]);

  // Create Laser Winning Line when game is won
  useEffect(() => {
    if (!boardGroupRef.current) return;
    const boardGroup = boardGroupRef.current;

    if (winningLineMeshRef.current) {
      boardGroup.remove(winningLineMeshRef.current);
      winningLineMeshRef.current = null;
    }

    if (gameStatus === 'won' && winResult && winResult.line) {
      const [a, , c] = winResult.line;
      const startPos = new THREE.Vector3(...getCellPosition(a));
      const endPos = new THREE.Vector3(...getCellPosition(c));

      startPos.y = 0.28;
      endPos.y = 0.28;

      const direction = new THREE.Vector3().subVectors(endPos, startPos);
      const length = direction.length() + 0.9;
      const center = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);

      const winningLineGroup = new THREE.Group();

      // Glowing Laser Cylinder
      const cylinderGeo = new THREE.CylinderGeometry(0.045, 0.045, length, 32);
      cylinderGeo.rotateX(Math.PI / 2); // align along Z

      const isXWin = winResult.winner === 'X';
      const laserColor = isXWin ? new THREE.Color('#00f2fe') : new THREE.Color('#ffaa00');

      const laserMat = new THREE.MeshPhysicalMaterial({
        color: laserColor,
        emissive: laserColor,
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0.85,
        metalness: 0.1,
        roughness: 0.1,
      });

      const laserMesh = new THREE.Mesh(cylinderGeo, laserMat);
      laserMesh.position.copy(center);
      laserMesh.lookAt(endPos);

      // Outer soft glow halo cylinder
      const haloGeo = new THREE.CylinderGeometry(0.12, 0.12, length, 16);
      haloGeo.rotateX(Math.PI / 2);
      const haloMat = new THREE.MeshBasicMaterial({
        color: laserColor,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.copy(center);
      haloMesh.lookAt(endPos);

      winningLineGroup.add(laserMesh);
      winningLineGroup.add(haloMesh);

      boardGroup.add(winningLineGroup);
      winningLineMeshRef.current = winningLineGroup;
    }
  }, [gameStatus, winResult]);

  // Raycaster Pointer Interaction Handlers
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current || !cameraRef.current || !sceneRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    // Track for camera/board parallax
    mousePosRef.current.targetX = x;
    mousePosRef.current.targetY = y;

    // Raycast onto cell plates
    if (viewMode === 'game' && gameStatus === 'playing' && !isAiThinking) {
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
      const intersects = raycaster.intersectObjects(cellPlatesRef.current, false);

      if (intersects.length > 0) {
        const hitPlate = intersects[0].object as THREE.Mesh;
        const cellIndex = hitPlate.userData.cellIndex;
        if (cellIndex !== undefined && board[cellIndex] === null) {
          if (hoveredCell !== cellIndex) {
            setHoveredCell(cellIndex);
          }
          return;
        }
      }
    }
    if (hoveredCell !== null) {
      setHoveredCell(null);
    }
  };

  const handlePointerLeave = () => {
    mousePosRef.current.targetX = 0;
    mousePosRef.current.targetY = 0;
    setHoveredCell(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (viewMode !== 'game' || gameStatus !== 'playing' || isAiThinking) return;
    if (!containerRef.current || !cameraRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    const intersects = raycaster.intersectObjects(cellPlatesRef.current, false);

    if (intersects.length > 0) {
      const hitPlate = intersects[0].object as THREE.Mesh;
      const cellIndex = hitPlate.userData.cellIndex;
      if (cellIndex !== undefined && board[cellIndex] === null) {
        onCellClick(cellIndex);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      id="three-canvas-container"
      className="w-full h-full relative cursor-pointer touch-none outline-none select-none"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
    />
  );
};
