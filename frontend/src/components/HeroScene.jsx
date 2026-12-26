import { Canvas } from '@react-three/fiber';
import { Center, Clone, Float, OrbitControls, useGLTF, Environment } from '@react-three/drei';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useMemo, Suspense, useRef } from 'react';
import { useInView } from 'motion/react';

function Display({ url }) {
  const { scene } = useGLTF(url);
  const room = useMemo(() => new RoomEnvironment(), []);
  return (
    <>
      <Environment frames={1} resolution={128}>
        <primitive object={room} />
      </Environment>
      <directionalLight position={[-4, 6, 3]} intensity={2.2} />
      <Float speed={1.7} rotationIntensity={0.24} floatIntensity={0.34}>
        <Center precise>
          <Clone object={scene} />
        </Center>
      </Float>
      <OrbitControls enableZoom={false} enablePan={false} enableDamping />
    </>
  );
}
export default function HeroScene({ url, poster }) {
  const viewport = useRef(null);
  const visible = useInView(viewport, { initial: true });
  return (
    <div ref={viewport}>
    <Suspense fallback={poster}>
      <Canvas
        frameloop={visible ? 'always' : 'demand'}
        resize={{ debounce: 0 }}
        camera={{ position: [0, 0, 6.65], fov: 33 }}
        dpr={[1, 1.5]}
        fallback={poster}
      >
        <Display url={url} />
      </Canvas>
    </Suspense>
    </div>
  );
}
