import { create } from 'zustand';
import { Bone, Euler, Group, Quaternion } from 'three';
import { IK_CHAIN_DEFINITIONS, type IKChainIdentifier } from '../constants/puppet';

const rad2deg = (r: number) => (r * 180) / Math.PI;
const deg2rad = (d: number) => (d * Math.PI) / 180;

export interface PoseSnapshot {
  bones: Record<
    string,
    {
      quaternion: [number, number, number, number];
      position: [number, number, number];
    }
  >;
}

interface BoneState {
  uuid: string;
  name: string;
  parent?: string;
  children: string[];
  restQuaternion: [number, number, number, number];
  restPosition: [number, number, number];
}

interface PuppetTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
}

export type PuppetMode = 'FK' | 'IK';

interface PuppetState {
  bones: Record<string, BoneState>;
  boneOrder: string[];
  boneRefs: Record<string, Bone>;
  boneRotationDeg: Record<string, [number, number, number]>;
  selectedBone?: string;
  mode: PuppetMode;
  puppetGroup: Group | null;
  puppetTransform: PuppetTransform;
  puppetControlMode: 'translate' | 'rotate' | 'scale';
  ikTargets: Record<IKChainIdentifier, [number, number, number]>;
  registerSkeleton: (rootBones: Bone[]) => void;
  selectBone: (uuid?: string) => void;
  setBoneRotation: (uuid: string, axis: 'x' | 'y' | 'z', value: number) => void;
  refreshBoneRotation: (uuid: string) => void;
  resetBone: (uuid: string) => void;
  setMode: (mode: PuppetMode) => void;
  setPuppetGroup: (group: Group | null) => void;
  setPuppetTransform: (update: Partial<PuppetTransform>) => void;
  syncPuppetTransformFromGroup: () => void;
  setPuppetControlMode: (mode: 'translate' | 'rotate' | 'scale') => void;
  setIKTarget: (chainId: IKChainIdentifier, position: [number, number, number]) => void;
  capturePose: () => PoseSnapshot;
  applyPose: (pose: PoseSnapshot) => void;
  getBoneObject: (uuid: string) => Bone | undefined;
  clearSkeleton: () => void;
  resetAllBones: () => void;
}

const createIKTargetDefaults = (): Record<IKChainIdentifier, [number, number, number]> => {
  return IK_CHAIN_DEFINITIONS.reduce((acc, chain) => {
    acc[chain.id] = chain.defaultOffset;
    return acc;
  }, {} as Record<IKChainIdentifier, [number, number, number]>);
};

const extractRotation = (bone: Bone): [number, number, number] => {
  const euler = new Euler().setFromQuaternion(bone.quaternion, bone.rotation.order);
  return [rad2deg(euler.x), rad2deg(euler.y), rad2deg(euler.z)];
};

export const usePuppetStore = create<PuppetState>((set, get) => ({
  bones: {},
  boneOrder: [],
  boneRefs: {},
  boneRotationDeg: {},
  selectedBone: undefined,
  mode: 'FK',
  puppetGroup: null,
  puppetTransform: {
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    scale: 1,
  },
  puppetControlMode: 'translate',
  ikTargets: createIKTargetDefaults(),
  registerSkeleton: (rootBones: Bone[]) => {
    if (!rootBones.length) return;
    const visited = new Set<string>();
    const queue = [...rootBones];
    const bones: Record<string, BoneState> = {};
    const boneRefs: Record<string, Bone> = {};
    const boneOrder: string[] = [];
    const boneRotationDeg: Record<string, [number, number, number]> = {};

    while (queue.length) {
      const current = queue.shift();
      if (!current || visited.has(current.uuid)) continue;
      visited.add(current.uuid);

      const parent = current.parent && current.parent.type === 'Bone' ? current.parent.uuid : undefined;
      const children = current.children.filter((child): child is Bone => child.type === 'Bone');

      boneRefs[current.uuid] = current;
      bones[current.uuid] = {
        uuid: current.uuid,
        name: current.name || current.uuid,
        parent,
        children: children.map((child) => child.uuid),
        restQuaternion: [...current.quaternion.toArray()] as [number, number, number, number],
        restPosition: [...current.position.toArray()] as [number, number, number],
      };
      boneRotationDeg[current.uuid] = extractRotation(current);
      boneOrder.push(current.uuid);

      queue.push(...children);
    }

    set({
      bones,
      boneRefs,
      boneOrder,
      boneRotationDeg,
    });
  },
  selectBone: (uuid) => set({ selectedBone: uuid }),
  setBoneRotation: (uuid, axis, value) => {
    const bone = get().boneRefs[uuid];
    if (!bone) return;
    const rotation = bone.rotation;
    rotation[axis] = deg2rad(value);
    bone.rotation.set(rotation.x, rotation.y, rotation.z, rotation.order);
    bone.updateMatrixWorld(true);
    const currentRotation = extractRotation(bone);
    set((state) => ({
      boneRotationDeg: {
        ...state.boneRotationDeg,
        [uuid]: [
          axis === 'x' ? value : currentRotation[0],
          axis === 'y' ? value : currentRotation[1],
          axis === 'z' ? value : currentRotation[2],
        ],
      },
    }));
  },
  refreshBoneRotation: (uuid) => {
    const bone = get().boneRefs[uuid];
    if (!bone) return;
    const rotation = extractRotation(bone);
    set((state) => ({
      boneRotationDeg: {
        ...state.boneRotationDeg,
        [uuid]: rotation,
      },
    }));
  },
  resetBone: (uuid) => {
    const boneRef = get().boneRefs[uuid];
    const boneState = get().bones[uuid];
    if (!boneRef || !boneState) return;
    const quat = new Quaternion().fromArray(boneState.restQuaternion);
    boneRef.quaternion.copy(quat);
    boneRef.position.fromArray(boneState.restPosition);
    boneRef.updateMatrixWorld(true);
    get().refreshBoneRotation(uuid);
  },
  setMode: (mode) => set({ mode }),
  setPuppetGroup: (group) => set({ puppetGroup: group }),
  setPuppetTransform: (update) => {
    set((state) => {
      const puppetGroup = state.puppetGroup;
      const nextTransform: PuppetTransform = {
        position: [...(update.position ?? state.puppetTransform.position)] as [number, number, number],
        rotation: [...(update.rotation ?? state.puppetTransform.rotation)] as [number, number, number],
        scale: update.scale ?? state.puppetTransform.scale,
      };

      if (puppetGroup) {
        puppetGroup.position.set(nextTransform.position[0], nextTransform.position[1], nextTransform.position[2]);
        puppetGroup.rotation.set(
          deg2rad(nextTransform.rotation[0]),
          deg2rad(nextTransform.rotation[1]),
          deg2rad(nextTransform.rotation[2]),
        );
        puppetGroup.scale.setScalar(nextTransform.scale);
        puppetGroup.updateMatrixWorld(true);
      }

      return {
        puppetTransform: nextTransform,
      };
    });
  },
  syncPuppetTransformFromGroup: () => {
    const state = get();
    const group = state.puppetGroup;
    if (!group) return;
    set({
      puppetTransform: {
        position: [...group.position.toArray()] as [number, number, number],
        rotation: [rad2deg(group.rotation.x), rad2deg(group.rotation.y), rad2deg(group.rotation.z)],
        scale: group.scale.x,
      },
    });
  },
  setPuppetControlMode: (mode) => set({ puppetControlMode: mode }),
  setIKTarget: (chainId, position) =>
    set((state) => ({
      ikTargets: {
        ...state.ikTargets,
        [chainId]: position,
      },
    })),
  capturePose: () => {
    const { boneRefs } = get();
    const snapshot: PoseSnapshot = {
      bones: {},
    };
    Object.values(boneRefs).forEach((bone) => {
      snapshot.bones[bone.uuid] = {
        quaternion: [...bone.quaternion.toArray()] as [number, number, number, number],
        position: [...bone.position.toArray()] as [number, number, number],
      };
    });
    return snapshot;
  },
  applyPose: (pose) => {
    const { boneRefs } = get();
    Object.entries(pose.bones).forEach(([uuid, transform]) => {
      const bone = boneRefs[uuid];
      if (!bone) return;
      bone.quaternion.fromArray(transform.quaternion);
      bone.position.fromArray(transform.position);
      bone.updateMatrixWorld(true);
      get().refreshBoneRotation(uuid);
    });
  },
  getBoneObject: (uuid) => get().boneRefs[uuid],
  clearSkeleton: () =>
    set({
      bones: {},
      boneRefs: {},
      boneOrder: [],
      boneRotationDeg: {},
      selectedBone: undefined,
      ikTargets: createIKTargetDefaults(),
      puppetGroup: null,
    }),
  resetAllBones: () => {
    const { bones, resetBone } = get();
    Object.keys(bones).forEach((uuid) => resetBone(uuid));
  },
}));
