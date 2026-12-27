/**
 * Endless Highway 3D - Traffic AI & Spawning Manager
 * Handles multi-lane AI traffic, variable speeds, lane changes, near-misses and collisions.
 */

import * as THREE from 'three';
import { TrafficVehicleData } from './types';
import { createTrafficVehicleMesh } from './models';
import { LANE_X } from './roadManager';

const TRAFFIC_COLORS = [
  '#ef4444', // Red
  '#3b82f6', // Blue
  '#10b981', // Green
  '#f59e0b', // Amber
  '#6366f1', // Indigo
  '#e2e8f0', // White/Silver
  '#334155', // Slate
  '#09090b', // Dark Obsidian
  '#ec4899', // Pink
];

interface TrafficInstance {
  data: TrafficVehicleData;
  meshGroup: THREE.Group;
  wheels: THREE.Group[];
  brakeLights: THREE.Mesh[];
  policeLights?: THREE.Mesh[];
  meshType: string;
}

export class TrafficManager {
  private scene: THREE.Scene;
  private vehicles: TrafficInstance[] = [];
  private nextVehicleId = 1;
  private maxVehicles = 18;

  // Callbacks
  public onNearMiss?: (vehicleData: TrafficVehicleData, combo: number) => void;
  public onOvertake?: (vehicleData: TrafficVehicleData) => void;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public init(startPlayerZ: number) {
    this.clear();
    // Spawn initial wave of vehicles at varied distances ahead
    let currentZ = startPlayerZ - 80;

    for (let i = 0; i < this.maxVehicles; i++) {
      currentZ -= 25 + Math.random() * 35;
      const lane = Math.floor(Math.random() * 3); // 0, 1, 2
      this.spawnVehicle(lane, currentZ);
    }
  }

  private spawnVehicle(laneIndex: number, zPos: number): TrafficInstance {
    const types: ('SEDAN' | 'SUV' | 'SPORT' | 'TRUCK' | 'POLICE')[] = ['SEDAN', 'SEDAN', 'SUV', 'SPORT', 'TRUCK'];
    if (Math.random() < 0.12) {
      types.push('POLICE');
    }
    const type = types[Math.floor(Math.random() * types.length)];
    const color = TRAFFIC_COLORS[Math.floor(Math.random() * TRAFFIC_COLORS.length)];

    let speedKmh = 110;
    let width = 1.9;
    let length = 4.2;
    let height = 1.4;

    if (type === 'TRUCK') {
      speedKmh = 75 + Math.random() * 20; // 75-95 km/h
      width = 2.5;
      length = 10.5;
      height = 3.6;
    } else if (type === 'SUV') {
      speedKmh = 100 + Math.random() * 25; // 100-125 km/h
      width = 2.0;
      length = 4.6;
      height = 1.7;
    } else if (type === 'SPORT') {
      speedKmh = 130 + Math.random() * 25; // 130-155 km/h
      width = 1.95;
      length = 4.3;
      height = 1.2;
    } else if (type === 'POLICE') {
      speedKmh = 140 + Math.random() * 25; // 140-165 km/h
      width = 1.9;
      length = 4.3;
      height = 1.4;
    } else {
      speedKmh = 105 + Math.random() * 25; // 105-130 km/h
    }

    const { root, wheels, brakeLights, policeLights } = createTrafficVehicleMesh(type, color);
    const xPos = LANE_X[laneIndex];
    root.position.set(xPos, 0, zPos);
    this.scene.add(root);

    const vehicleData: TrafficVehicleData = {
      id: this.nextVehicleId++,
      type,
      lane: laneIndex,
      targetLane: laneIndex,
      isChangingLane: false,
      laneChangeProgress: 0,
      speedKmh,
      targetSpeedKmh: speedKmh,
      z: zPos,
      x: xPos,
      width,
      length,
      height,
      color,
      nearMissed: false,
      overtaken: false,
    };

    const instance: TrafficInstance = {
      data: vehicleData,
      meshGroup: root,
      wheels,
      brakeLights,
      policeLights,
      meshType: type,
    };

    this.vehicles.push(instance);
    return instance;
  }

  public update(delta: number, playerZ: number, playerX: number, playerSpeedKmh: number) {
    const playerDistKm = Math.abs(playerZ) / 1000;
    
    // Scale traffic count and lane change aggression by distance
    this.maxVehicles = Math.min(26, 16 + Math.floor(playerDistKm * 1.5));

    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const v = this.vehicles[i];
      const data = v.data;

      // Move vehicle forward along Z (negative Z is forward)
      const speedMs = (data.speedKmh * 1000) / 3600;
      data.z -= speedMs * delta;
      v.meshGroup.position.z = data.z;

      // Animate wheels rotation based on speed
      const wheelRotSpeed = (speedMs / 0.35) * delta;
      for (const wheel of v.wheels) {
        wheel.rotation.x -= wheelRotSpeed;
      }

      // Police flashing lightbar animation
      if (v.policeLights && v.policeLights.length >= 2) {
        const time = Date.now() * 0.01;
        const flashL = Math.sin(time) > 0;
        (v.policeLights[0].material as THREE.MeshStandardMaterial).emissiveIntensity = flashL ? 4.0 : 0.2;
        (v.policeLights[1].material as THREE.MeshStandardMaterial).emissiveIntensity = !flashL ? 4.0 : 0.2;
      }

      // Smooth Lane Changing AI
      if (data.isChangingLane) {
        data.laneChangeProgress += delta * 1.5; // ~0.66s lane change
        if (data.laneChangeProgress >= 1.0) {
          data.laneChangeProgress = 1.0;
          data.isChangingLane = false;
          data.lane = data.targetLane;
        }
        const startX = LANE_X[data.lane];
        const targetX = LANE_X[data.targetLane];
        // Smooth sine ease
        const t = Math.sin((data.laneChangeProgress * Math.PI) / 2);
        data.x = startX + (targetX - startX) * t;
        v.meshGroup.position.x = data.x;
        // Subtle body roll during lane shift
        v.meshGroup.rotation.y = (targetX - startX) * 0.08 * Math.sin(data.laneChangeProgress * Math.PI);
      } else {
        // Randomly decide to switch lanes occasionally if clear
        if (Math.random() < 0.002 + playerDistKm * 0.0005) {
          this.tryInitiateLaneChange(v);
        }
      }

      // Near-Miss Calculation
      // If player is overtaking at high speed and narrowly misses this car
      const relZ = Math.abs(playerZ - data.z);
      const relX = Math.abs(playerX - data.x);
      const playerPassingSpeed = playerSpeedKmh - data.speedKmh;

      if (!data.nearMissed && relZ < (data.length / 2 + 2.0) && relX < (data.width / 2 + 1.25) && relX > (data.width / 2 + 0.3)) {
        if (playerPassingSpeed > 20 && playerSpeedKmh > 90) {
          data.nearMissed = true;
          if (this.onNearMiss) {
            this.onNearMiss(data, 1);
          }
        }
      }

      // Overtake registration
      if (!data.overtaken && playerZ < data.z - data.length) {
        data.overtaken = true;
        if (this.onOvertake) {
          this.onOvertake(data);
        }
      }

      // Recycle vehicle if it falls behind camera (playerZ + 60m) or gets too far ahead (>500m)
      if (data.z > playerZ + 65 || data.z < playerZ - 550) {
        this.recycleVehicle(v, playerZ);
      }
    }

    // Ensure we maintain desired density
    while (this.vehicles.length < this.maxVehicles) {
      const minAheadZ = playerZ - 120 - Math.random() * 320;
      const lane = Math.floor(Math.random() * 3);
      this.spawnVehicle(lane, minAheadZ);
    }
  }

  private tryInitiateLaneChange(instance: TrafficInstance) {
    const data = instance.data;
    if (data.isChangingLane) return;

    // Pick adjacent lane
    const possibleLanes: number[] = [];
    if (data.lane > 0) possibleLanes.push(data.lane - 1);
    if (data.lane < 2) possibleLanes.push(data.lane + 1);

    if (possibleLanes.length === 0) return;
    const targetLane = possibleLanes[Math.floor(Math.random() * possibleLanes.length)];

    // Check if target lane is clear near this car
    const isTargetLaneOccupied = this.vehicles.some((other) => {
      if (other.data.id === data.id) return false;
      if (other.data.lane === targetLane || (other.data.isChangingLane && other.data.targetLane === targetLane)) {
        return Math.abs(other.data.z - data.z) < 25.0;
      }
      return false;
    });

    if (!isTargetLaneOccupied) {
      data.targetLane = targetLane;
      data.isChangingLane = true;
      data.laneChangeProgress = 0;
    }
  }

  private recycleVehicle(instance: TrafficInstance, playerZ: number) {
    const data = instance.data;
    // Spawn ahead of player in a random safe lane
    const newZ = playerZ - (150 + Math.random() * 300);
    const newLane = Math.floor(Math.random() * 3);

    data.z = newZ;
    data.lane = newLane;
    data.targetLane = newLane;
    data.isChangingLane = false;
    data.laneChangeProgress = 0;
    data.x = LANE_X[newLane];
    data.nearMissed = false;
    data.overtaken = false;

    instance.meshGroup.position.set(data.x, 0, newZ);
    instance.meshGroup.rotation.y = 0;
  }

  /**
   * Check collision against player car bounding box
   */
  public checkCollision(playerX: number, playerZ: number, playerWidth: number, playerLength: number): TrafficVehicleData | null {
    for (const v of this.vehicles) {
      const d = v.data;
      const dx = Math.abs(playerX - d.x);
      const dz = Math.abs(playerZ - d.z);

      const hitWidth = (playerWidth + d.width) * 0.44; // slight forgiveness buffer
      const hitLength = (playerLength + d.length) * 0.44;

      if (dx < hitWidth && dz < hitLength) {
        return d;
      }
    }
    return null;
  }

  public clear() {
    for (const v of this.vehicles) {
      this.scene.remove(v.meshGroup);
    }
    this.vehicles = [];
  }
}
