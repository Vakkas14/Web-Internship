import { lazy, Suspense, useState } from 'react';
import { Box, Image } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import ProductPhoto from './ProductPhoto';
import { SceneBoundary } from './SceneBoundary';

const ProductScene = lazy(() => import('./ProductScene'));

export default function ProductMedia({ product, initialModel = false }) {
  const [showModel, setShowModel] = useState(initialModel);
  const reducedMotion = useReducedMotion();
  const canShowModel = Boolean(product.modelUrl);
  const showViewer = canShowModel && showModel;
  const photo = <ProductPhoto source={product.image} name={product.name} className="h-full w-full object-contain p-[10%]" />;
  const fallback = <div className="relative h-full">
    {photo}
    <p role="status" className="absolute bottom-4 left-4 rounded-lg bg-slate-950/85 px-3 py-2 text-sm text-white">3D preview unavailable</p>
  </div>;
  return (
    <div className="relative aspect-square min-w-0 overflow-hidden rounded-3xl bg-[var(--surface)]">
      {showViewer ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={photo}>
            <ProductScene url={product.modelUrl} fallback={fallback} reducedMotion={reducedMotion} />
          </Suspense>
        </SceneBoundary>
      ) : photo}
      {canShowModel && (
        <button type="button" onClick={() => setShowModel(!showModel)}
          className="absolute right-4 top-4 inline-flex items-center gap-2 rounded-xl bg-slate-950/85 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-950">
          {showViewer ? <Image className="size-4" /> : <Box className="size-4" />}
          {showViewer ? 'View photo' : 'View in 3D'}
        </button>
      )}
    </div>
  );
}
