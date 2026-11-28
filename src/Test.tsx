import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
const Box=({p,s,c}:{p:[number,number,number],s:[number,number,number],c:string})=>(<mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c}/></mesh>);
export const Test: React.FC = () => {
  const f=useCurrentFrame(); const {width,height}=useVideoConfig();
  return (<ThreeCanvas width={width} height={height} camera={{position:[0,2.2,7],fov:45}} shadows style={{background:'#cfe3ff'}}>
    <ambientLight intensity={0.5}/><directionalLight position={[3,6,4]} intensity={1.2} castShadow/>
    <Box p={[0,-0.05,0]} s={[10,0.1,10]} c="#b98a5e"/><Box p={[0,2.5,-3]} s={[10,5,0.1]} c="#f2e6d0"/>
    <Box p={[-2.5,0.4,-1.8]} s={[2.2,0.5,1.6]} c="#5b7db1"/><Box p={[2.6,0.9,-2.6]} s={[1.2,1.8,0.6]} c="#7a4e2d"/>
    {Array.from({length:30}).map((_,i)=>(<Box key={i} p={[-4+(i%10)*0.9,0.15+Math.floor(i/10)*0.0,1.5+Math.floor(i/10)*0.6]} s={[0.3,0.3,0.3]} c={`hsl(${i*12},60%,55%)`}/>))}
    <group position={[0,0,0]} rotation={[0,Math.sin(f/15)*0.4,0]}>
      <mesh position={[0,1.0,0]} castShadow><capsuleGeometry args={[0.35,0.8,8,16]}/><meshStandardMaterial color="#2f5d8a"/></mesh>
      <mesh position={[0,2.0,0]} scale={[0.85,1.1,0.9]} castShadow><sphereGeometry args={[0.32,32,32]}/><meshStandardMaterial color="#e0b08a"/></mesh>
    </group>
  </ThreeCanvas>);
};
