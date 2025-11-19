import { Bone, Quaternion, Vector3 } from 'three';

const tempTarget = new Vector3();
const tempCurrent = new Vector3();
const tempEnd = new Vector3();
const tempAxis = new Vector3();
const tempToEnd = new Vector3();
const tempToTarget = new Vector3();
const tempQuat = new Quaternion();

export interface IKChainRuntime {
  bones: Bone[];
  target: Vector3;
}

export const solveCCD = (chain: IKChainRuntime, iterations = 15, threshold = 0.005) => {
  const { bones, target } = chain;
  if (bones.length < 2) return;
  tempTarget.copy(target);

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const endEffector = bones[bones.length - 1];
    endEffector.updateMatrixWorld(true);
    tempEnd.setFromMatrixPosition(endEffector.matrixWorld);

    if (tempEnd.distanceTo(tempTarget) <= threshold) break;

    for (let i = bones.length - 2; i >= 0; i -= 1) {
      const bone = bones[i];
      bone.updateMatrixWorld(true);
      tempCurrent.setFromMatrixPosition(bone.matrixWorld);
      const nextEnd = bones[bones.length - 1];
      nextEnd.updateMatrixWorld(true);
      tempEnd.setFromMatrixPosition(nextEnd.matrixWorld);

      tempToEnd.subVectors(tempEnd, tempCurrent).normalize();
      tempToTarget.subVectors(tempTarget, tempCurrent).normalize();

      const dot = Math.min(Math.max(tempToEnd.dot(tempToTarget), -1), 1);
      const angle = Math.acos(dot);

      if (!Number.isFinite(angle) || angle === 0) continue;

      tempAxis.crossVectors(tempToEnd, tempToTarget);
      if (tempAxis.lengthSq() === 0) continue;

      tempAxis.normalize();
      tempQuat.setFromAxisAngle(tempAxis, angle);
      bone.quaternion.multiply(tempQuat);
      bone.updateMatrixWorld(true);
    }
  }
};
