import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type { ThreeEvent } from '@react-three/fiber';
import {
  ContactShadows,
  Html,
  OrbitControls,
  TransformControls,
  useGLTF,
} from '@react-three/drei';
import { Bone, Color, Group, Mesh, SkinnedMesh, Vector3 } from 'three';
import { SkeletonUtils } from 'three-stdlib';
import { IK_CHAIN_DEFINITIONS, PUPPET_MODEL_URL } from '../constants/puppet';
import { usePuppetStore } from '../store/puppetStore';
import { solveCCD } from '../utils/ik';
import { useLightingStore } from '../store/lightingStore';

useGLTF.preload(PUPPET_MODEL_URL);

const defaultWebgl2Support =
  typeof document !== 'undefined'
    ? !!document.createElement('canvas').getContext('webgl2')
    : true;

const PuppetModel = () => {
  const gltf = useGLTF(PUPPET_MODEL_URL);
  const puppetGroupRef = useRef<Group>(null);
  const registerSkeleton = usePuppetStore((state) => state.registerSkeleton);
  const setPuppetGroup = usePuppetStore((state) => state.setPuppetGroup);
  const clearSkeleton = usePuppetStore((state) => state.clearSkeleton);

  const clonedScene = useMemo(() => {
    return SkeletonUtils.clone(gltf.scene) as Group;
  }, [gltf.scene]);

  useEffect(() => {
    clearSkeleton();
    const bones: Bone[] = [];
    clonedScene.traverse((obj) => {
      if (obj instanceof Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if ((obj as SkinnedMesh).isSkinnedMesh) {
        const skinned = obj as SkinnedMesh;
        skinned.castShadow = true;
        skinned.receiveShadow = true;
        skinned.skeleton.bones.forEach((bone) => {
          if (!bones.includes(bone)) {
            bones.push(bone);
          }
        });
      }
    });
    if (bones.length) {
      registerSkeleton(bones);
    }
  }, [clonedScene, registerSkeleton, clearSkeleton]);

  useEffect(() => {
    if (puppetGroupRef.current) {
      setPuppetGroup(puppetGroupRef.current);
    }
  }, [setPuppetGroup]);

  return <primitive object={clonedScene} ref={puppetGroupRef} />;
};

const SceneLights = () => {
  const ambientIntensity = useLightingStore((state) => state.ambientIntensity);
  const ambientColor = useLightingStore((state) => state.ambientColor);
  const directional = useLightingStore((state) => state.directional);
  const fill = useLightingStore((state) => state.fill);
  const spotlight = useLightingStore((state) => state.spotlight);

  return (
    <>
      <ambientLight
        intensity={ambientIntensity}
        color={new Color(ambientColor)}
      />
      {directional.enabled && (
        <directionalLight
          position={directional.position}
          intensity={directional.intensity}
          color={new Color(directional.color)}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={0.5}
          shadow-camera-far={30}
          shadow-camera-left={-15}
          shadow-camera-right={15}
          shadow-camera-top={15}
          shadow-camera-bottom={-15}
        />
      )}
      {fill.enabled && (
        <directionalLight
          position={fill.position}
          intensity={fill.intensity}
          color={new Color(fill.color)}
        />
      )}
      {spotlight.enabled && (
        <spotLight
          position={spotlight.position}
          intensity={spotlight.intensity}
          angle={spotlight.angle}
          penumbra={spotlight.penumbra}
          color={new Color(spotlight.color)}
          castShadow
          shadow-bias={-0.00005}
        />
      )}
    </>
  );
};

const StageFloor = () => (
  <>
    <mesh
      rotation-x={-Math.PI / 2}
      position={[0, -0.02, 0]}
      receiveShadow
    >
      <planeGeometry args={[30, 30]} />
      <meshStandardMaterial color="#0f172a" />
    </mesh>
    <ContactShadows
      scale={15}
      opacity={0.55}
      blur={2.4}
      far={10}
      resolution={2048}
      color="#020617"
    />
  </>
);

const BoneTransformGizmo = () => {
  const selectedBone = usePuppetStore((state) => state.selectedBone);
  const getBoneObject = usePuppetStore((state) => state.getBoneObject);
  const refreshBoneRotation = usePuppetStore((state) => state.refreshBoneRotation);
  const { gl } = useThree();

  const bone = selectedBone ? getBoneObject(selectedBone) : undefined;

  if (!bone) return null;

  return (
    <TransformControls
      object={bone}
      mode="rotate"
      size={0.6}
      onObjectChange={() => {
        if (selectedBone) {
          refreshBoneRotation(selectedBone);
        }
      }}
      onMouseDown={() => {
        gl.domElement.style.cursor = 'grabbing';
      }}
      onMouseUp={() => {
        gl.domElement.style.cursor = 'auto';
      }}
    />
  );
};

const PuppetRootControls = () => {
  const puppetGroup = usePuppetStore((state) => state.puppetGroup);
  const mode = usePuppetStore((state) => state.puppetControlMode);
  const syncPuppetTransformFromGroup = usePuppetStore(
    (state) => state.syncPuppetTransformFromGroup,
  );

  if (!puppetGroup) return null;

  return (
    <TransformControls
      object={puppetGroup}
      mode={mode}
      size={1.2}
      onObjectChange={syncPuppetTransformFromGroup}
    />
  );
};

const IKHandles = () => {
  const mode = usePuppetStore((state) => state.mode);
  const ikTargets = usePuppetStore((state) => state.ikTargets);
  const setIKTarget = usePuppetStore((state) => state.setIKTarget);
  const puppetGroup = usePuppetStore((state) => state.puppetGroup);
  const [dragged, setDragged] = useState<string | null>(null);

  const handleDragStart = (id: string) => () => setDragged(id);
  const handleDragEnd = () => setDragged(null);

  if (mode !== 'IK' || !puppetGroup) return null;

  const handles = IK_CHAIN_DEFINITIONS.map((chain) => {
    const localPosition = ikTargets[chain.id];
    const worldPosition = new Vector3(...localPosition);
    puppetGroup.localToWorld(worldPosition);

    return (
      <mesh
        key={chain.id}
        position={worldPosition}
        onPointerDown={(event) => {
          event.stopPropagation();
          handleDragStart(chain.id)();
        }}
        onPointerUp={(event) => {
          event.stopPropagation();
          handleDragEnd();
        }}
        onPointerMove={(event: ThreeEvent<PointerEvent>) => {
          if (dragged !== chain.id) return;
          event.stopPropagation();
          const hit = event.point.clone();
          puppetGroup.worldToLocal(hit);
          setIKTarget(chain.id, [hit.x, hit.y, hit.z]);
        }}
      >
        <sphereGeometry args={[0.06, 24, 24]} />
        <meshStandardMaterial
          color={dragged === chain.id ? '#f97316' : '#22d3ee'}
          emissive={dragged === chain.id ? '#f97316' : '#22d3ee'}
          emissiveIntensity={dragged === chain.id ? 0.8 : 0.4}
        />
      </mesh>
    );
  });

  return <>{handles}</>;
};

const IKSolver = () => {
  const mode = usePuppetStore((state) => state.mode);
  const ikTargets = usePuppetStore((state) => state.ikTargets);
  const boneRefs = usePuppetStore((state) => state.boneRefs);
  const bones = usePuppetStore((state) => state.bones);
  const puppetGroup = usePuppetStore((state) => state.puppetGroup);
  const chains = useMemo(() => {
    return IK_CHAIN_DEFINITIONS.map((chain) => {
      const chainBones = chain.boneNames
        .map((name) => {
          const entry = Object.values(bones).find((bone) => bone.name === name);
          if (!entry) return undefined;
          return boneRefs[entry.uuid];
        })
        .filter((bone): bone is Bone => Boolean(bone));
      return {
        id: chain.id,
        bones: chainBones,
      };
    });
  }, [bones, boneRefs]);

  useFrame(() => {
    if (mode !== 'IK' || !puppetGroup) return;
    chains.forEach((chain) => {
      if (!chain.bones.length) return;
      const targetArray = ikTargets[chain.id];
      const targetWorld = new Vector3(...targetArray);
      puppetGroup.localToWorld(targetWorld);
      solveCCD({
        bones: chain.bones,
        target: targetWorld,
      });
    });
  });

  return null;
};

const SceneContent = () => (
  <>
    <color attach="background" args={['#020617']} />
    <fog attach="fog" args={['#020617', 10, 40]} />
    <SceneLights />
    <Suspense
      fallback={
        <Html center>
          <div className="rounded-lg bg-slate-900/80 px-6 py-4 text-slate-100 shadow-xl">
            Loading puppet...
          </div>
        </Html>
      }
    >
      <PuppetModel />
      <BoneTransformGizmo />
      <PuppetRootControls />
      <IKHandles />
      <IKSolver />
    </Suspense>
    <StageFloor />
    <OrbitControls
      makeDefault
      maxPolarAngle={Math.PI / 2.1}
      minDistance={3}
      maxDistance={14}
    />
  </>
);

const StageCanvas = () => {
  const [webgl2Supported, setWebgl2Supported] = useState(defaultWebgl2Support);

  return (
    <div className="relative h-full min-h-[640px] w-full overflow-hidden rounded-xl border border-slate-700/60 bg-slate-900 shadow-[0_20px_60px_rgba(15,23,42,0.45)]">
      {!webgl2Supported && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/80 px-8 text-center">
          <div>
            <p className="text-lg font-semibold text-accent-primary">
              WebGL2 Required
            </p>
            <p className="mt-2 text-sm text-slate-300">
              Your browser must support WebGL2 to run the shadow puppet
              simulator.
            </p>
          </div>
        </div>
      )}
      <Canvas
        shadows
        camera={{ position: [4, 3.2, 6], fov: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          if (!(gl.getContext() instanceof WebGL2RenderingContext)) {
            setWebgl2Supported(false);
          }
          gl.shadowMap.enabled = true;
        }}
      >
        <SceneContent />
      </Canvas>
    </div>
  );
};

export default StageCanvas;
