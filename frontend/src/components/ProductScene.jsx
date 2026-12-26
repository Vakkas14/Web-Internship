import { Suspense, useEffect, useState, useMemo } from 'react';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Canvas } from '@react-three/fiber';
import { Bounds, Clone, Environment, OrbitControls, useGLTF } from '@react-three/drei';

function ProductModel({ url, onReady }) {
  const { scene } = useGLTF(url);
  useEffect(() => { onReady(true); }, [onReady]);
  return <Bounds fit clip observe margin={1.25}><Clone object={scene} /></Bounds>;
}

export default function ProductScene({ url, fallback, reducedMotion }) {
  const [ready, setReady] = useState(false);
  const room = useMemo(() => new RoomEnvironment(), []);
  return (
    <div className="relative h-full">
      <Canvas dpr={[1, 1.5]} frameloop="demand" camera={{ position: [0, 0, 6], fov: 38 }} fallback={fallback}>
        <Environment frames={1} resolution={128}><primitive object={room}/></Environment>
        <directionalLight position={[-4, 6, 3]} intensity={2.2} />
        <OrbitControls makeDefault enablePan={false} enableDamping={!reducedMotion} />
        <Suspense fallback={null}>
          <ProductModel url={url} onReady={setReady} />
        </Suspense>
      </Canvas>
      {!ready && <p role="status" className="pointer-events-none absolute inset-x-0 top-1/2 text-center text-sm">Loading 3D model…</p>}
    </div>
  );
}
