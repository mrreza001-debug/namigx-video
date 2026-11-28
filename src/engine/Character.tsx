import React from 'react';

export type Look = {
  skin: string; hair: string; hairStyle: 'short' | 'curly' | 'bald' | 'long';
  beard: 'full' | 'stubble' | 'goatee' | 'none'; moustache: boolean;
  shirt: string; pants: string; shoes: string; eye: string; mole?: boolean; scale?: number;
};

const M = ({c, r = 0.6, m = 0}: {c: string; r?: number; m?: number}) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} />
);

// pose: all angles in radians
export type Pose = {
  headYaw: number; headPitch: number; torsoLean: number;
  lArmX: number; lArmZ: number; rArmX: number; rArmZ: number; lElbow: number; rElbow: number;
  lLeg: number; rLeg: number; lKnee: number; rKnee: number; bob: number;
  mouth: number; blink: number; brow: number; smile: number;
};

export const basePose = (): Pose => ({
  headYaw: 0, headPitch: 0, torsoLean: 0, lArmX: 0, lArmZ: -0.12, rArmX: 0, rArmZ: 0.12,
  lElbow: -0.15, rElbow: -0.15, lLeg: 0, rLeg: 0, lKnee: 0, rKnee: 0, bob: 0,
  mouth: 0, blink: 0, brow: 0, smile: 0.2,
});

const Finger = ({x, len, skin, nail, rot = 0}: {x: number; len: number; skin: string; nail: string; rot?: number}) => (
  <group position={[x, -0.055, 0]} rotation={[0, 0, rot]}>
    <mesh position={[0, -len / 2, 0]} castShadow><capsuleGeometry args={[0.0085, len, 4, 8]} /><M c={skin} /></mesh>
    <mesh position={[0, -len - 0.004, 0.006]}><boxGeometry args={[0.012, 0.012, 0.003]} /><M c={nail} r={0.3} /></mesh>
  </group>
);

const Hand = ({skin}: {skin: string}) => {
  const nail = '#f3d6cc';
  return (
    <group>
      <mesh castShadow scale={[1, 1.15, 0.55]}><sphereGeometry args={[0.045, 16, 12]} /><M c={skin} /></mesh>
      <Finger x={-0.027} len={0.038} skin={skin} nail={nail} />
      <Finger x={-0.009} len={0.046} skin={skin} nail={nail} />
      <Finger x={0.009} len={0.044} skin={skin} nail={nail} />
      <Finger x={0.026} len={0.036} skin={skin} nail={nail} />
      <group position={[0.045, -0.01, 0.01]} rotation={[0, 0, -0.9]}>
        <mesh position={[0, -0.02, 0]} castShadow><capsuleGeometry args={[0.01, 0.035, 4, 8]} /><M c={skin} /></mesh>
      </group>
    </group>
  );
};

const Arm = ({side, x, z, elbow, look}: {side: 1 | -1; x: number; z: number; elbow: number; look: Look}) => (
  <group position={[0.27 * side, 1.42, 0]} rotation={[x, 0, z]}>
    <mesh position={[0, -0.04, 0]} castShadow><sphereGeometry args={[0.075, 16, 12]} /><M c={look.shirt} /></mesh>
    <mesh position={[0, -0.17, 0]} castShadow><capsuleGeometry args={[0.058, 0.22, 6, 12]} /><M c={look.shirt} /></mesh>
    <group position={[0, -0.32, 0]} rotation={[elbow, 0, 0]}>
      <mesh position={[0, -0.13, 0]} castShadow><capsuleGeometry args={[0.046, 0.2, 6, 12]} /><M c={look.skin} /></mesh>
      <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.06, 0.055, 0.05, 12]} /><M c={look.shirt} /></mesh>
      <group position={[0, -0.29, 0]}><Hand skin={look.skin} /></group>
    </group>
  </group>
);

const Leg = ({side, a, knee, look}: {side: 1 | -1; a: number; knee: number; look: Look}) => (
  <group position={[0.11 * side, 0.92, 0]} rotation={[a, 0, 0]}>
    <mesh position={[0, -0.22, 0]} castShadow><capsuleGeometry args={[0.08, 0.32, 6, 12]} /><M c={look.pants} r={0.8} /></mesh>
    <group position={[0, -0.44, 0]} rotation={[knee, 0, 0]}>
      <mesh position={[0, -0.2, 0]} castShadow><capsuleGeometry args={[0.065, 0.3, 6, 12]} /><M c={look.pants} r={0.8} /></mesh>
      <group position={[0, -0.42, 0.05]}>
        <mesh castShadow><boxGeometry args={[0.12, 0.08, 0.27]} /><M c={look.shoes} r={0.4} /></mesh>
        <mesh position={[0, -0.045, 0]}><boxGeometry args={[0.125, 0.02, 0.28]} /><M c="#efefef" /></mesh>
        <mesh position={[0, 0.042, 0.07]}><boxGeometry args={[0.07, 0.006, 0.08]} /><M c="#ffffff" /></mesh>
      </group>
    </group>
  </group>
);

const Eye = ({x, look, blink}: {x: number; look: Look; blink: number}) => (
  <group position={[x, 0.035, 0.205]}>
    <mesh scale={[1, 1 - blink * 0.92, 0.6]}><sphereGeometry args={[0.036, 20, 16]} /><M c="#fbfbf8" r={0.2} /></mesh>
    <mesh position={[0, 0, 0.02]} scale={[1, 1 - blink * 0.92, 0.4]}><sphereGeometry args={[0.019, 16, 12]} /><M c={look.eye} r={0.2} /></mesh>
    <mesh position={[0, 0, 0.028]} scale={[1, 1 - blink * 0.92, 0.3]}><sphereGeometry args={[0.009, 12, 8]} /><M c="#0b0b0b" r={0.1} /></mesh>
    <mesh position={[0.006, 0.007, 0.032]}><sphereGeometry args={[0.004, 8, 6]} /><meshBasicMaterial color="#ffffff" /></mesh>
    {/* upper lid + lashes */}
    <mesh position={[0, 0.03 - blink * 0.03, 0.006]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.078, 0.012, 0.03]} /><M c={look.skin} /></mesh>
    {[-0.028, -0.014, 0, 0.014, 0.028].map((lx, i) => (
      <mesh key={i} position={[lx, 0.038 - blink * 0.03, 0.022]} rotation={[0.9, 0, lx * 6 * Math.sign(x)]}><boxGeometry args={[0.003, 0.016, 0.002]} /><M c="#141414" /></mesh>
    ))}
    <mesh position={[0, -0.034, 0.004]}><boxGeometry args={[0.07, 0.008, 0.026]} /><M c={look.skin} /></mesh>
  </group>
);

export const Character: React.FC<{look: Look; pose: Pose; position: [number, number, number]; rotY?: number}> = ({look, pose, position, rotY = 0}) => {
  const s = look.scale ?? 1;
  const beardC = look.hair;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[s, s, s]}>
      <group position={[0, pose.bob, 0]}>
        <Leg side={-1} a={pose.lLeg} knee={pose.lKnee} look={look} />
        <Leg side={1} a={pose.rLeg} knee={pose.rKnee} look={look} />
        <group position={[0, 0.92, 0]} rotation={[pose.torsoLean, 0, 0]}>
          <group position={[0, -0.92, 0]}>
            {/* hips + belt */}
            <mesh position={[0, 0.96, 0]} castShadow scale={[1, 0.6, 0.75]}><sphereGeometry args={[0.2, 20, 14]} /><M c={look.pants} r={0.8} /></mesh>
            <mesh position={[0, 1.03, 0]}><cylinderGeometry args={[0.2, 0.2, 0.05, 20]} /><M c="#3a2618" r={0.4} /></mesh>
            <mesh position={[0, 1.03, 0.2]}><boxGeometry args={[0.05, 0.04, 0.01]} /><M c="#c9a74a" m={0.8} r={0.3} /></mesh>
            {/* strong torso: wide chest, V shape */}
            <mesh position={[0, 1.25, 0]} castShadow scale={[1.25, 1.05, 0.75]}><capsuleGeometry args={[0.2, 0.26, 8, 18]} /><M c={look.shirt} r={0.85} /></mesh>
            {/* collar + buttons + pocket */}
            <mesh position={[0, 1.47, 0.09]} rotation={[0.4, 0, 0]}><torusGeometry args={[0.07, 0.015, 8, 16, Math.PI]} /><M c={look.shirt} /></mesh>
            {[1.38, 1.3, 1.22, 1.14].map((y, i) => (<mesh key={i} position={[0, y, 0.155]}><sphereGeometry args={[0.008, 8, 6]} /><M c="#eeeeee" /></mesh>))}
            <mesh position={[0.1, 1.33, 0.152]}><boxGeometry args={[0.07, 0.06, 0.005]} /><M c={look.shirt} r={1} /></mesh>
            <Arm side={-1} x={pose.lArmX} z={pose.lArmZ} elbow={pose.lElbow} look={look} />
            <Arm side={1} x={pose.rArmX} z={pose.rArmZ} elbow={pose.rElbow} look={look} />
            {/* neck */}
            <mesh position={[0, 1.53, 0]} castShadow><cylinderGeometry args={[0.055, 0.065, 0.1, 14]} /><M c={look.skin} /></mesh>
            {/* head */}
            <group position={[0, 1.71, 0]} rotation={[pose.headPitch, pose.headYaw, 0]}>
              {/* OVAL head */}
              <mesh castShadow scale={[0.9, 1.18, 0.95]}><sphereGeometry args={[0.2, 32, 24]} /><M c={look.skin} r={0.55} /></mesh>
              {/* defined jaw / chin */}
              <mesh position={[0, -0.13, 0.04]} castShadow scale={[1.05, 0.55, 0.9]}><sphereGeometry args={[0.13, 24, 16]} /><M c={look.skin} r={0.55} /></mesh>
              <mesh position={[0, -0.19, 0.11]} scale={[1, 0.7, 0.8]}><sphereGeometry args={[0.04, 14, 10]} /><M c={look.skin} /></mesh>
              {/* forehead brow ridge */}
              <mesh position={[0, 0.075, 0.16]} scale={[1.6, 0.35, 0.6]}><sphereGeometry args={[0.06, 16, 10]} /><M c={look.skin} /></mesh>
              <Eye x={-0.072} look={look} blink={pose.blink} />
              <Eye x={0.072} look={look} blink={pose.blink} />
              {/* eyebrows */}
              <mesh position={[-0.072, 0.1 + pose.brow * 0.02, 0.2]} rotation={[0, 0, 0.12 - pose.brow * 0.25]}><boxGeometry args={[0.07, 0.014, 0.014]} /><M c={look.hair} r={0.9} /></mesh>
              <mesh position={[0.072, 0.1 + pose.brow * 0.02, 0.2]} rotation={[0, 0, -0.12 + pose.brow * 0.25]}><boxGeometry args={[0.07, 0.014, 0.014]} /><M c={look.hair} r={0.9} /></mesh>
              {/* nose */}
              <mesh position={[0, -0.01, 0.22]} rotation={[0.25, 0, 0]}><capsuleGeometry args={[0.022, 0.06, 6, 10]} /><M c={look.skin} /></mesh>
              <mesh position={[0, -0.05, 0.235]}><sphereGeometry args={[0.027, 14, 10]} /><M c={look.skin} /></mesh>
              <mesh position={[-0.017, -0.06, 0.232]}><sphereGeometry args={[0.007, 8, 6]} /><M c="#5a3a2c" /></mesh>
              <mesh position={[0.017, -0.06, 0.232]}><sphereGeometry args={[0.007, 8, 6]} /><M c="#5a3a2c" /></mesh>
              {/* mouth: inner + lips */}
              <mesh position={[0, -0.115, 0.2]} scale={[1 + pose.smile * 0.2, 0.15 + pose.mouth * 0.9, 0.4]}><sphereGeometry args={[0.04, 16, 10]} /><M c="#4a1414" r={0.9} /></mesh>
              <mesh position={[0, -0.1 + pose.mouth * 0.004, 0.212]} rotation={[0, 0, 0]} scale={[1 + pose.smile * 0.15, 0.35, 0.5]}><sphereGeometry args={[0.042, 16, 10]} /><M c="#b45a52" r={0.5} /></mesh>
              <mesh position={[0, -0.128 - pose.mouth * 0.03, 0.208]} scale={[0.95, 0.4, 0.5]}><sphereGeometry args={[0.042, 16, 10]} /><M c="#c0645b" r={0.5} /></mesh>
              {pose.mouth > 0.25 && <mesh position={[0, -0.106, 0.214]} scale={[1, 0.25, 0.3]}><boxGeometry args={[0.05, 0.012, 0.01]} /><M c="#ffffff" r={0.2} /></mesh>}
              {/* ears */}
              {[-1, 1].map((sd) => (
                <group key={sd} position={[0.178 * sd, 0.0, 0]}>
                  <mesh scale={[0.35, 1, 0.7]}><sphereGeometry args={[0.055, 14, 10]} /><M c={look.skin} /></mesh>
                  <mesh position={[0.008 * sd, 0, 0.005]} scale={[0.2, 0.7, 0.45]}><sphereGeometry args={[0.05, 12, 8]} /><M c="#c98f70" /></mesh>
                </group>
              ))}
              {/* hair */}
              {look.hairStyle !== 'bald' && (
                <group>
                  <mesh position={[0, 0.07, -0.015]} scale={[0.95, 0.95, 1.0]}><sphereGeometry args={[0.205, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.48]} /><M c={look.hair} r={0.95} /></mesh>
                  <mesh position={[0, 0.17, 0.09]} rotation={[0.5, 0, 0]} scale={[1.4, 0.4, 0.7]}><sphereGeometry args={[0.08, 16, 10]} /><M c={look.hair} r={0.95} /></mesh>
                  {[-1, 1].map((sd) => (<mesh key={sd} position={[0.17 * sd, 0.05, -0.02]} scale={[0.3, 0.9, 1]}><sphereGeometry args={[0.09, 12, 10]} /><M c={look.hair} r={0.95} /></mesh>))}
                  {look.hairStyle === 'curly' && [0, 1, 2, 3, 4, 5, 6].map((i) => (<mesh key={i} position={[Math.cos(i) * 0.12, 0.2, Math.sin(i) * 0.1 - 0.02]}><sphereGeometry args={[0.05, 10, 8]} /><M c={look.hair} r={1} /></mesh>))}
                </group>
              )}
              {/* beard / moustache / goatee */}
              {look.beard === 'full' && <mesh position={[0, -0.15, 0.06]} scale={[1.08, 0.62, 0.95]}><sphereGeometry args={[0.135, 22, 14, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65]} /><M c={beardC} r={1} /></mesh>}
              {look.beard === 'stubble' && <mesh position={[0, -0.15, 0.06]} scale={[1.07, 0.6, 0.94]}><sphereGeometry args={[0.134, 22, 14, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6]} /><meshStandardMaterial color={beardC} transparent opacity={0.45} roughness={1} /></mesh>}
              {(look.beard === 'goatee' || look.beard === 'full') && <mesh position={[0, -0.2, 0.135]} scale={[0.7, 0.9, 0.6]}><sphereGeometry args={[0.04, 12, 10]} /><M c={beardC} r={1} /></mesh>}
              {look.moustache && <mesh position={[0, -0.083, 0.228]} rotation={[0, 0, 0]} scale={[1.6, 0.35, 0.5]}><sphereGeometry args={[0.03, 12, 8]} /><M c={beardC} r={1} /></mesh>}
              {look.mole && <mesh position={[0.08, -0.07, 0.19]}><sphereGeometry args={[0.006, 8, 6]} /><M c="#3a2418" /></mesh>}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
