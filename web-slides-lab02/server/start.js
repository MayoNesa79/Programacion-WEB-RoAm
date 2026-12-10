import { MongoClient } from 'mongodb';
import { createApiServer } from './api.js';
import { createAuth } from './auth.js';

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error('Falta MONGODB_URI');
  process.exit(1);
}
const { AUTH_USERNAME, AUTH_PASSWORD, JWT_SECRET } = process.env;
if (!AUTH_USERNAME || !AUTH_PASSWORD || !JWT_SECRET) {
  console.error('Faltan AUTH_USERNAME, AUTH_PASSWORD o JWT_SECRET');
  process.exit(1);
}

const client = new MongoClient(uri);
try {
  await client.connect();
  const database = client.db(process.env.MONGODB_DB || 'web_slides');
  await database.command({ ping: 1 });
  const port = Number(process.env.PORT || 3001);
  createApiServer(database.collection('projects'), process.env.ALLOWED_ORIGIN || '',
    createAuth(AUTH_USERNAME, AUTH_PASSWORD, JWT_SECRET))
    .listen(port, '0.0.0.0', () => console.log(`API lista en el puerto ${port}`));
} catch (error) {
  console.error('No se pudo conectar a MongoDB:', error);
  await client.close();
  process.exit(1);
}
