import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { adminDb, mediaBucket } from '../backend/config/db.js';
import sampleProducts from './products.js';

if (process.argv.includes('-d')) throw new Error('This seed only imports sample data');
const password = process.env.SEED_PASSWORD;
if (!password || Buffer.byteLength(password) < 12 || Buffer.byteLength(password) > 72) {
  throw new Error('Set SEED_PASSWORD to a unique password between 12 and 72 bytes');
}

const client = adminDb();
const bucket = client.storage.from(mediaBucket);
const mediaFiles = ['airpods.jpg', 'phone.jpg', 'camera.jpg', 'playstation.jpg', 'mouse.jpg', 'alexa.jpg'];
const seedId = (group, index) => 'a5a00000-0000-4000-8000-' + group + String(index).padStart(10, '0');

async function checked(request) {
  const { data, error } = await request;
  if (error) throw new Error(error.message, { cause: error });
  return data;
}

const sampleAccounts = [
  { name: 'Sample Admin', email: process.env.SEED_ADMIN_EMAIL || 'admin@example.com', is_admin: true },
  { name: 'Sample Seller', email: process.env.SEED_SELLER_EMAIL || 'seller@example.com', is_seller: true },
  { name: 'Sample Customer', email: process.env.SEED_CUSTOMER_EMAIL || 'john@example.com' },
];

async function ensureDemoAccount({ name, email, ...roles }) {
  let user;
  for (let page = 1; ; page += 1) {
    const { users } = await checked(client.auth.admin.listUsers({ page, perPage: 100 }));
    user = users.find((candidate) => candidate.email?.toLowerCase() === email.toLowerCase());
    if (user || users.length < 100) break;
  }
  if (user && !user.app_metadata?.storefront_seed) {
    throw new Error('Choose a different seed email. That address belongs to an existing account: ' + email);
  }
  if (!user) {
    ({ user } = await checked(client.auth.admin.createUser({
      email, password, email_confirm: true, user_metadata: { name }, app_metadata: { storefront_seed: true },
    })));
  }
  await checked(client.from('profiles').update(roles).eq('id', user.id));
  return user;
}

async function upload(file, contentType = 'image/jpeg', directory = 'images/') {
  const path = 'demo/' + file;
  const local = new URL('../frontend/public/' + directory + file, import.meta.url);
  const bytes = await readFile(fileURLToPath(local));
  await checked(bucket.upload(path, bytes, { contentType, upsert: true }));
  return bucket.getPublicUrl(path).data.publicUrl;
}

const [, seller] = await Promise.all(sampleAccounts.map(ensureDemoAccount));
const categoryNames = ['Electronics', 'Clothing', 'Accessories'];
const categoryIds = {};
for (const [index, name] of categoryNames.entries()) {
  await checked(client.from('categories').upsert({
    id: seedId('01', index), name, description: 'Category for ' + name,
  }, { onConflict: 'name', ignoreDuplicates: true }));
  categoryIds[name] = (await checked(client.from('categories').select('id').eq('name', name).single())).id;
}

const headphoneModel = await upload('headphones.glb', 'model/gltf-binary', '');
await checked(client.from('profiles').update({
  seller_info: { name: 'Super Electronics', logo_path: 'demo/airpods.jpg', description: 'Consumer electronics' },
}).eq('id', seller.id));

for (const [index, product] of sampleProducts.entries()) {
  await checked(client.from('products').upsert({
    id: seedId('02', index), seller_id: seller.id, category_id: categoryIds[product.category],
    name: product.name, description: product.description, image_url: await upload(mediaFiles[index]),
    brand: product.brand, price: product.price, count_in_stock: product.countInStock,
    model_url: index === 0 ? headphoneModel : null,
  }, { onConflict: 'id', ignoreDuplicates: true }));
}
console.log('Sample accounts, categories, products, and media are ready.');
