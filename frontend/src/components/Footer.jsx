import { Link } from 'react-router-dom';
export default function Footer() {
  return (
    <footer className="wrap foot">
      <Link to="/" className="brand">
        <i />
        <i />
        <i />
        Forma
      </Link>
      <Link to="/?shop=all">Shop all</Link>
      <Link to="/?saved=1">Wishlist</Link>
      <Link to="/cart">Bag</Link>
    </footer>
  );
}
