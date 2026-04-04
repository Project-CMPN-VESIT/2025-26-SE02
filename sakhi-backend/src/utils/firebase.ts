import * as admin from 'firebase-admin';

// Initialize Firebase Admin recursively avoiding duplicate initialization
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
    console.log('[Firebase] Admin SDK initialized successfully');
  } catch (error) {
    console.warn('[Firebase] Warning: Failed to initialize. Ensure GOOGLE_APPLICATION_CREDENTIALS is set.');
  }
}

export default admin;
