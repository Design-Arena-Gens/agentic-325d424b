export const PUPPET_MODEL_URL =
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/RiggedFigure/glTF/RiggedFigure.gltf';

export type IKChainIdentifier =
  | 'leftArm'
  | 'rightArm'
  | 'leftLeg'
  | 'rightLeg';

export interface IKChainDefinition {
  id: IKChainIdentifier;
  label: string;
  boneNames: string[];
  defaultOffset: [number, number, number];
}

export const IK_CHAIN_DEFINITIONS: IKChainDefinition[] = [
  {
    id: 'leftArm',
    label: 'Left Arm',
    boneNames: ['arm_joint_L_1', 'arm_joint_L_2', 'arm_joint_L_3'],
    defaultOffset: [0.35, 1.4, 0],
  },
  {
    id: 'rightArm',
    label: 'Right Arm',
    boneNames: ['arm_joint_R_1', 'arm_joint_R_2', 'arm_joint_R_3'],
    defaultOffset: [-0.35, 1.4, 0],
  },
  {
    id: 'leftLeg',
    label: 'Left Leg',
    boneNames: ['leg_joint_L_1', 'leg_joint_L_2', 'leg_joint_L_3', 'leg_joint_L_5'],
    defaultOffset: [0.2, 0.3, 0.15],
  },
  {
    id: 'rightLeg',
    label: 'Right Leg',
    boneNames: ['leg_joint_R_1', 'leg_joint_R_2', 'leg_joint_R_3', 'leg_joint_R_5'],
    defaultOffset: [-0.2, 0.3, 0.15],
  },
];
