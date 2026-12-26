import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ProductPhoto({ source, name, className, loading }) {
  const [failedSource, setFailedSource] = useState(null);
  if (!source || failedSource === source) {
    return <div role="img" aria-label={'Photo unavailable for ' + name}
      className="grid h-full w-full place-items-center bg-slate-100 text-slate-400 dark:bg-slate-900">
      <ImageOff aria-hidden="true" className="size-12" />
    </div>;
  }
  return <img src={source} alt={name} loading={loading} className={className} onError={() => setFailedSource(source)} />;
}
