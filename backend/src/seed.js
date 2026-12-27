import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import admin from 'firebase-admin';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function stripBom(text) {
  return String(text || '').replace(/^\uFEFF/, '');
}

function initAdmin() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const cred = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    admin.initializeApp({ credential: admin.credential.cert(cred) });
  } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({ credential: admin.credential.applicationDefault() });
  } else {
    throw new Error(
      'Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS in backend/.env before running seed.'
    );
  }
}

async function seed() {
  initAdmin();
  const db = admin.firestore();

  const productsPath = path.resolve(__dirname, '../../data/products.json');
  const raw = stripBom(fs.readFileSync(productsPath, 'utf8'));
  const products = JSON.parse(raw);

  console.log(`Seeding ${products.length} Yebaz products into Firestore...`);
  const batchSize = 400;
  for (let i = 0; i < products.length; i += batchSize) {
    const batch = db.batch();
    const chunk = products.slice(i, i + batchSize);
    for (const p of chunk) {
      const ref = db.collection('products').doc(p.id);
      batch.set(
        ref,
        {
          ...p,
          featured: p.featured || i === 0 && chunk.indexOf(p) < 8,
          topSelling: p.topSelling || (chunk.indexOf(p) >= 8 && chunk.indexOf(p) < 16),
          isNew: p.isNew || (chunk.indexOf(p) >= 16 && chunk.indexOf(p) < 24),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );
    }
    await batch.commit();
  }

  console.log('Seeding completed successfully.');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
