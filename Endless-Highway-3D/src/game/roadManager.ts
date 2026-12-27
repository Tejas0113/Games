/**
 * Endless Highway 3D - Procedural Road & Environment Chunk Manager
 * Implements seamless object recycling for infinite 60FPS highway rendering.
 */

import * as THREE from 'three';
import { BiomeType } from './types';
import { createPineTree, createOakTree, createCactus, createStreetLamp, createHighwayGantry, createBillboard } from './models';

export const CHUNK_LENGTH = 50.0;
export const NUM_CHUNKS = 26; // Total ~1.3km visible road horizon
export const ROAD_WIDTH = 13.0; // 3 lanes (4m each) + shoulders
export const LANE_X = [-4.0, 0.0, 4.0]; // Left, Center, Right lanes

export interface RoadChunk {
  group: THREE.Group;
  index: number;
  zPos: number;
  biome: BiomeType;
  streetlamps: THREE.Mesh[];
  terrainMesh: THREE.Mesh;
}

export class RoadManager {
  private scene: THREE.Scene;
  private chunks: RoadChunk[] = [];
  private nextChunkIndex = 0;
  private furthestZ = 0;
  private currentBiome: BiomeType = 'COUNTRYSIDE';

  // Shared Materials
  private matAsphalt: THREE.MeshStandardMaterial;
  private matShoulder: THREE.MeshStandardMaterial;
  private matWhiteDashed: THREE.MeshBasicMaterial;
  private matYellowSolid: THREE.MeshBasicMaterial;
  private matGuardrail: THREE.MeshStandardMaterial;
  private matGrassCountryside: THREE.MeshStandardMaterial;
  private matGrassSunset: THREE.MeshStandardMaterial;
  private matSandDesert: THREE.MeshStandardMaterial;
  private matSlateCyber: THREE.MeshStandardMaterial;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Asphalt with subtle roughness
    this.matAsphalt = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.85,
      metalness: 0.1,
    });

    this.matShoulder = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.9,
      metalness: 0.05,
    });

    this.matWhiteDashed = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.matYellowSolid = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
    this.matGuardrail = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.8 });

    // Terrain materials for biomes
    this.matGrassCountryside = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.9 });
    this.matGrassSunset = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.9 });
    this.matSandDesert = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.95 });
    this.matSlateCyber = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.7 });

    this.initRoad();
  }

  private initRoad() {
    this.chunks = [];
    this.nextChunkIndex = 0;
    this.furthestZ = 50.0; // Start slightly behind camera

    for (let i = 0; i < NUM_CHUNKS; i++) {
      const z = -(i * CHUNK_LENGTH);
      const chunk = this.createChunk(this.nextChunkIndex++, z);
      this.chunks.push(chunk);
      this.scene.add(chunk.group);
      this.furthestZ = z;
    }
  }

  private getBiomeForDistance(distanceMeters: number): BiomeType {
    const km = distanceMeters / 1000;
    if (km < 2.5) return 'COUNTRYSIDE';
    if (km < 6.0) return 'SUNSET_MOUNTAIN';
    if (km < 11.0) return 'DESERT';
    return 'CYBER_CITY';
  }

  private getTerrainMaterial(biome: BiomeType): THREE.MeshStandardMaterial {
    switch (biome) {
      case 'SUNSET_MOUNTAIN':
        return this.matGrassSunset;
      case 'DESERT':
        return this.matSandDesert;
      case 'CYBER_CITY':
        return this.matSlateCyber;
      default:
        return this.matGrassCountryside;
    }
  }

  private createChunk(index: number, zPos: number): RoadChunk {
    const group = new THREE.Group();
    group.position.set(0, 0, zPos);
    group.name = `RoadChunk_${index}`;

    const biome = this.getBiomeForDistance(Math.abs(zPos));
    const streetlamps: THREE.Mesh[] = [];

    // 1. Main Asphalt Highway Surface
    const asphaltGeo = new THREE.PlaneGeometry(ROAD_WIDTH, CHUNK_LENGTH);
    asphaltGeo.rotateX(-Math.PI / 2);
    const asphalt = new THREE.Mesh(asphaltGeo, this.matAsphalt);
    asphalt.position.y = 0.01;
    asphalt.receiveShadow = true;
    group.add(asphalt);

    // 2. Road Shoulders / Edges (Left & Right)
    const shoulderGeo = new THREE.PlaneGeometry(2.0, CHUNK_LENGTH);
    shoulderGeo.rotateX(-Math.PI / 2);

    const shoulderL = new THREE.Mesh(shoulderGeo, this.matShoulder);
    shoulderL.position.set(-ROAD_WIDTH / 2 - 1.0, 0.008, 0);
    shoulderL.receiveShadow = true;

    const shoulderR = new THREE.Mesh(shoulderGeo, this.matShoulder);
    shoulderR.position.set(ROAD_WIDTH / 2 + 1.0, 0.008, 0);
    shoulderR.receiveShadow = true;

    group.add(shoulderL, shoulderR);

    // 3. Yellow Solid Shoulder Edge Lines
    const lineGeo = new THREE.PlaneGeometry(0.18, CHUNK_LENGTH);
    lineGeo.rotateX(-Math.PI / 2);

    const yellowLineL = new THREE.Mesh(lineGeo, this.matYellowSolid);
    yellowLineL.position.set(-ROAD_WIDTH / 2 + 0.1, 0.02, 0);

    const yellowLineR = new THREE.Mesh(lineGeo, this.matYellowSolid);
    yellowLineR.position.set(ROAD_WIDTH / 2 - 0.1, 0.02, 0);

    group.add(yellowLineL, yellowLineR);

    // 4. White Dashed Lane Dividers (Between Lane -1/0 and 0/1)
    const dashLength = 4.0;
    const gapLength = 6.0;
    const numDashes = Math.floor(CHUNK_LENGTH / (dashLength + gapLength));
    const dashGeo = new THREE.PlaneGeometry(0.16, dashLength);
    dashGeo.rotateX(-Math.PI / 2);

    for (let d = 0; d < numDashes; d++) {
      const dashZ = -CHUNK_LENGTH / 2 + d * (dashLength + gapLength) + dashLength / 2;

      // Divider 1 (at x = -2.0)
      const d1 = new THREE.Mesh(dashGeo, this.matWhiteDashed);
      d1.position.set(-2.0, 0.02, dashZ);

      // Divider 2 (at x = 2.0)
      const d2 = new THREE.Mesh(dashGeo, this.matWhiteDashed);
      d2.position.set(2.0, 0.02, dashZ);

      group.add(d1, d2);
    }

    // 5. Guardrails along shoulders
    const railLength = CHUNK_LENGTH;
    const railBeamGeo = new THREE.BoxGeometry(0.15, 0.35, railLength);
    const postGeo = new THREE.BoxGeometry(0.15, 0.9, 0.15);

    const railL = new THREE.Mesh(railBeamGeo, this.matGuardrail);
    railL.position.set(-ROAD_WIDTH / 2 - 1.9, 0.65, 0);
    railL.castShadow = true;

    const railR = new THREE.Mesh(railBeamGeo, this.matGuardrail);
    railR.position.set(ROAD_WIDTH / 2 + 1.9, 0.65, 0);
    railR.castShadow = true;

    group.add(railL, railR);

    // Guardrail support posts every 10 meters
    for (let p = -CHUNK_LENGTH / 2 + 5; p <= CHUNK_LENGTH / 2; p += 10) {
      const pL = new THREE.Mesh(postGeo, this.matGuardrail);
      pL.position.set(-ROAD_WIDTH / 2 - 1.9, 0.45, p);
      const pR = new THREE.Mesh(postGeo, this.matGuardrail);
      pR.position.set(ROAD_WIDTH / 2 + 1.9, 0.45, p);
      group.add(pL, pR);
    }

    // 6. Roadside Terrain / Hills extending to horizon
    const terrainGeo = new THREE.PlaneGeometry(160, CHUNK_LENGTH, 8, 4);
    terrainGeo.rotateX(-Math.PI / 2);
    const terrainMat = this.getTerrainMaterial(biome);
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, -0.05, 0);
    terrainMesh.receiveShadow = true;
    group.add(terrainMesh);

    // 7. Scenery Props (Trees, Streetlamps, Billboards, Gantries)
    this.populateChunkScenery(group, index, biome, streetlamps);

    return {
      group,
      index,
      zPos,
      biome,
      streetlamps,
      terrainMesh,
    };
  }

  private populateChunkScenery(group: THREE.Group, index: number, biome: BiomeType, streetlamps: THREE.Mesh[]) {
    // Streetlamp every 3rd chunk on alternating sides
    if (index % 3 === 0) {
      const isLeft = index % 6 === 0;
      const { group: lamp, lightMesh } = createStreetLamp();
      lamp.position.set(isLeft ? -ROAD_WIDTH / 2 - 2.8 : ROAD_WIDTH / 2 + 2.8, 0, 0);
      if (!isLeft) lamp.rotation.y = Math.PI;
      group.add(lamp);
      streetlamps.push(lightMesh);
    }

    // Overhead Gantry Sign every 12th chunk
    if (index > 0 && index % 12 === 0) {
      const names = [
        ['INTERSTATE 80', 'SPEEDWAY VALLEY'],
        ['PACIFIC COAST 1', 'SUNSET RIDGE'],
        ['ROUTE 66', 'DESERT CANYON'],
        ['NEO METRO 99', 'CYBER CITY LOOP'],
      ];
      const gantryIdx = Math.floor(Math.abs(index) / 12) % names.length;
      const namePair = names[gantryIdx] || names[0];
      const gantry = createHighwayGantry(namePair[0], namePair[1]);
      gantry.position.set(0, 0, 0);
      group.add(gantry);
    }

    // Roadside Billboard every 8th chunk
    if (Math.abs(index) % 8 === 4) {
      const isLeft = Math.abs(index) % 16 === 4;
      const ads = [
        ['TURBO NITRO', 'IGNITE YOUR SPEED'],
        ['APEX TIRES', 'ULTIMATE GRIP & CONTROL'],
        ['HYPER ENERGY', 'STAY AWAKE, STAY FAST'],
        ['INFINITY MOTORS', 'THE FUTURE OF DRIVING'],
      ];
      const adIdx = Math.floor(Math.abs(index) / 8) % ads.length;
      const ad = ads[adIdx] || ads[0];
      const billboard = createBillboard(ad[0], ad[1], isLeft);
      billboard.position.set(isLeft ? -ROAD_WIDTH / 2 - 8.5 : ROAD_WIDTH / 2 + 8.5, 0, 0);
      group.add(billboard);
    }

    // Vegetation & trees on left and right sides
    const numTreesPerSide = 3;
    for (let t = 0; t < numTreesPerSide; t++) {
      const treeZ = -CHUNK_LENGTH / 2 + (t + 0.5) * (CHUNK_LENGTH / numTreesPerSide) + (Math.sin(index * 3 + t) * 3);

      // Left side vegetation
      const distL = -ROAD_WIDTH / 2 - 4.5 - (Math.abs(Math.sin(index * 7 + t)) * 12);
      const treeObjL = this.createVegetationForBiome(biome, index + t * 2);
      treeObjL.position.set(distL, 0, treeZ);
      const scaleL = 0.85 + (Math.abs(Math.cos(index + t)) * 0.4);
      treeObjL.scale.set(scaleL, scaleL, scaleL);
      group.add(treeObjL);

      // Right side vegetation
      const distR = ROAD_WIDTH / 2 + 4.5 + (Math.abs(Math.cos(index * 5 + t)) * 12);
      const treeObjR = this.createVegetationForBiome(biome, index + t * 2 + 1);
      treeObjR.position.set(distR, 0, treeZ);
      const scaleR = 0.85 + (Math.abs(Math.sin(index + t * 3)) * 0.4);
      treeObjR.scale.set(scaleR, scaleR, scaleR);
      group.add(treeObjR);
    }
  }

  private createVegetationForBiome(biome: BiomeType, seed: number): THREE.Group {
    if (biome === 'DESERT') {
      return createCactus();
    }
    if (biome === 'SUNSET_MOUNTAIN') {
      return seed % 2 === 0 ? createPineTree() : createOakTree();
    }
    if (biome === 'CYBER_CITY') {
      // Sleek angular cyber pillar / palm
      return createPineTree();
    }
    return seed % 2 === 0 ? createOakTree() : createPineTree();
  }

  /**
   * Called every frame in the game loop to recycle chunks behind player
   */
  public update(playerZ: number, onBiomeChange?: (newBiome: BiomeType) => void) {
    const recycleThreshold = playerZ + CHUNK_LENGTH * 2; // When chunk is 2 chunks behind player

    for (let i = 0; i < this.chunks.length; i++) {
      const chunk = this.chunks[i];

      // If chunk is behind camera, move it to the front
      if (chunk.group.position.z > recycleThreshold) {
        const newZ = this.furthestZ - CHUNK_LENGTH;
        chunk.group.position.z = newZ;
        chunk.zPos = newZ;
        chunk.index = this.nextChunkIndex++;
        this.furthestZ = newZ;

        // Check if biome evolved
        const newBiome = this.getBiomeForDistance(Math.abs(newZ));
        if (newBiome !== chunk.biome) {
          chunk.biome = newBiome;
          chunk.terrainMesh.material = this.getTerrainMaterial(newBiome);
        }

        if (newBiome !== this.currentBiome) {
          this.currentBiome = newBiome;
          if (onBiomeChange) onBiomeChange(newBiome);
        }
      }
    }
  }

  public reset() {
    // Remove old chunks from scene
    for (const chunk of this.chunks) {
      this.scene.remove(chunk.group);
    }
    this.initRoad();
  }

  public getCurrentBiome(): BiomeType {
    return this.currentBiome;
  }
}
