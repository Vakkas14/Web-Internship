import { lazy, Suspense, useState, useContext } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Rotate3D,
  AudioLines,
  Camera,
  Gamepad2,
  Expand,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Shop, money } from '../shop';
import { SceneBoundary } from './SceneBoundary';
const Scene = lazy(() => import('./HeroScene'));
const slides = [
  ['Pulse One', 'Sound in', 'full color', 'Wireless noise-canceling headphones', AudioLines, '#ffddc3'],
  ['Frame 35', 'Frame the', 'everyday', 'Compact digital camera', Camera, '#d1e1df'],
  ['Arc Controller', 'Play your', 'way', 'Wireless dual-stick controller', Gamepad2, '#e1dbff'],
];
export default function Hero({ products }) {
  const [index, select] = useState(0);
  const reduced = useReducedMotion();
  const { show } = useContext(Shop);
  const choices = slides.filter(([name]) => products.some((p) => p.name === name && p.brand === 'Forma'));
  if (!choices.length) return null;
  const current = index % choices.length;
  const [name, title, end, subtitle, Icon, color] = choices[current];
  const item = products.find((p) => p.name === name && p.brand === 'Forma');
  const poster = <img src={item.image} alt={name} />;
  return (
    <section className="feature" style={{ '--tint': color }} aria-label="Featured products">
      <div className="copy" key={name}>
        <div className="eyebrow">
          <Icon size={20} /> Forma {name}
        </div>
        <h1>
          {title}
          <br />
          {end}
          <em>.</em>
        </h1>
        <p>{subtitle}</p>
        <Link className="pill" to={'/product/' + item._id}>
          Shop now <ArrowUpRight size={19} />
        </Link>
        <strong>{money(item.price)}</strong>
      </div>
      <div className="stage">
        <div className="orbits" />
        <div className="ground" />
        <div className="object" key={item._id}>
          {reduced || !item.modelUrl ? (
            poster
          ) : (
            <SceneBoundary fallback={poster}>
              <Suspense fallback={poster}>
                <Scene url={item.modelUrl} poster={poster} />
              </Suspense>
            </SceneBoundary>
          )}
        </div>
        <button onClick={() => show(item)} className="expand circle" aria-label="Expand 3D preview">
          <Expand size={18} />
        </button>
        <button className="spin" onClick={() => show(item)}>
          <Rotate3D size={19} /> {reduced ? 'View in 3D' : 'Drag to rotate'}
        </button>
      </div>
      {choices.length > 1 && (
        <div className="pager">
          <button
            aria-label="Previous feature"
            onClick={() => select((current + choices.length - 1) % choices.length)}
          >
            <ArrowLeft />
          </button>
          <button aria-label="Next feature" onClick={() => select((current + 1) % choices.length)}>
            <ArrowRight />
          </button>
          {choices.map(([label], i) => (
            <button key={label} aria-label={label} aria-pressed={current === i} onClick={() => select(i)} />
          ))}
        </div>
      )}
    </section>
  );
}
