import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Box, Star } from 'lucide-react';
import { motion, useReducedMotion, useSpring } from 'motion/react';
import ProductPhoto from './ProductPhoto';
import { Shop, money } from '../shop';

export default function ProductCard({ product, studio }) {
  const { saved, toggle, show, add, ready, pending } = useContext(Shop);
  const selected = saved.includes(product._id);
  const reduced = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 240, damping: 23 });
  const rotateY = useSpring(0, { stiffness: 240, damping: 23 });
  function tilt(event) {
    if (reduced || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    rotateX.set((0.5 - (event.clientY - rect.top) / rect.height) * 13);
    rotateY.set(((event.clientX - rect.left) / rect.width - 0.5) * 13);
  }
  const url = '/product/' + product._id;
  const photo = <ProductPhoto source={product.image} name={product.name} loading="lazy" className="photo" />;
  return (
    <article>
      <div
        className="tile"
        onPointerMove={tilt}
        onPointerLeave={() => {
          rotateX.set(0);
          rotateY.set(0);
        }}
      >
        <motion.div style={{ rotateX, rotateY }}>
          {studio ? <button onClick={() => show(product)}>{photo}</button> : <Link to={url}>{photo}</Link>}
        </motion.div>
        <button
          aria-label={'Save ' + product.name}
          aria-pressed={selected}
          disabled={!ready || pending}
          className="heart circle"
          onClick={() => toggle(product._id)}
        >
          <Heart fill={selected ? 'currentColor' : 'none'} />
        </button>
        {product.modelUrl && (
          <button
            className="model"
            aria-label={'Preview ' + product.name + ' in 3D'}
            onClick={() => show(product)}
          >
            <Box size={16} />
            3D
          </button>
        )}
      </div>
      <div className="caption">
        <Link to={url}>
          <small>
            {product.category?.name}
            {product.numReviews > 0 && (
              <>
                {' '}
                · <Star size={12} fill="currentColor" /> {product.rating}
              </>
            )}
          </small>
          <h3>{product.name}</h3>
          {money(product.price)}
        </Link>
        <button
          className="circle"
          aria-label={'Add ' + product.name + ' to bag'}
          disabled={!product.countInStock}
          onClick={() => add(product)}
        >
          {product.countInStock ? <Plus /> : 'Sold out'}
        </button>
      </div>
    </article>
  );
}
