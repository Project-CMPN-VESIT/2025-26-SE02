import * as admin from 'firebase-admin';
import path from 'path';

// Initialize Firebase Admin — fail fast on startup rather than at runtime
if (!admin.apps.length) {
  try {
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.resolve(process.cwd(), 'firebase-service-account.json');
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccountPath),
    });
    console.log('[Firebase] Admin SDK initialized successfully.');
  } catch (error) {
    console.error('[Firebase] Failed to initialize Admin SDK:', error);
    // Non-fatal for server startup — FCM features will be unavailable
  }
}

export default admin;
