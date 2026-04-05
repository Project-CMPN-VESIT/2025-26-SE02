import * as admin from 'firebase-admin';
import path from 'path';

// Initialize Firebase Admin recursively avoiding duplicate initialization
if (!admin.apps.length) {
  try {
    const serviceAccountPath = path.resolve(process.cwd(), 'firebase-service-account.json');

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath)
    });
    console.log('[Firebase] Admin SDK initialized successfully using local service account file');
  } catch (error) {
    console.warn('[Firebase] Warning: Failed to initialize. Falling back to default credentials.', error);
    try {
      admin.initializeApp();
    } catch (fallbackError) {
      console.error('[Firebase] Fatal Error: Could not initialize Firebase Admin SDK', fallbackError);
    }
  }
}

export default admin;
