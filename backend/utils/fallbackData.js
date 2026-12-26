import sampleProducts from '../../database/products.js';

const names = ['Electronics', 'Clothing', 'Accessories'];
export const fallbackCategories = names.map((name, index) => ({
  _id: '65000000000000000000010' + (index + 1),
  name, description: 'Category for ' + name, isActive: true,
}));

const sampleImages = ['airpods.jpg', 'phone.jpg', 'camera.jpg', 'playstation.jpg', 'mouse.jpg', 'alexa.jpg'];

export const fallbackProducts = sampleProducts.map((product, index) => ({
  ...product,
  image: '/images/' + sampleImages[index],
  _id: '65000000000000000000000' + (index + 1),
  modelUrl: index === 0 ? '/headphones.glb' : null,
  category: fallbackCategories.find((category) => category.name === product.category),
  reviews: [],
}));
