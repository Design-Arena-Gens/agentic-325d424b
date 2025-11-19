import { describe, expect, it, beforeEach } from 'vitest';
import { Bone } from 'three';
import { usePuppetStore } from './puppetStore';

describe('puppet store', () => {
  beforeEach(() => {
    usePuppetStore.getState().clearSkeleton();
    usePuppetStore.setState((state) => ({
      ...state,
      puppetTransform: {
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        scale: 1,
      },
      ikTargets: state.ikTargets,
      puppetGroup: null,
    }));
  });

  it('registers a simple skeleton and stores bone metadata', () => {
    const root = new Bone();
    root.name = 'root';
    const child = new Bone();
    child.name = 'child';
    root.add(child);

    usePuppetStore.getState().registerSkeleton([root]);

    const { bones, boneRefs, boneOrder } = usePuppetStore.getState();
    expect(Object.keys(bones)).toHaveLength(2);
    expect(boneOrder).toContain(root.uuid);
    expect(boneOrder).toContain(child.uuid);
    expect(boneRefs[root.uuid]).toBe(root);
    expect(bones[child.uuid]?.parent).toBe(root.uuid);
  });

  it('updates bone rotation in degrees when setting rotation', () => {
    const root = new Bone();
    const child = new Bone();
    root.add(child);
    usePuppetStore.getState().registerSkeleton([root]);

    usePuppetStore.getState().setBoneRotation(child.uuid, 'x', 45);
    const { boneRotationDeg } = usePuppetStore.getState();
    expect(Math.round(boneRotationDeg[child.uuid][0])).toBe(45);
  });

  it('captures and reapplies pose snapshots', () => {
    const bone = new Bone();
    usePuppetStore.getState().registerSkeleton([bone]);
    usePuppetStore.getState().setBoneRotation(bone.uuid, 'y', 30);

    const snapshot = usePuppetStore.getState().capturePose();

    usePuppetStore.getState().resetBone(bone.uuid);
    expect(Math.round(usePuppetStore.getState().boneRotationDeg[bone.uuid][1])).toBe(0);

    usePuppetStore.getState().applyPose(snapshot);
    expect(Math.round(usePuppetStore.getState().boneRotationDeg[bone.uuid][1])).toBe(30);
  });
});
