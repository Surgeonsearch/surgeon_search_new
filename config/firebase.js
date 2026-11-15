const admin = require('firebase-admin');
const { getMessaging } = require('firebase-admin/messaging');
const path = require('path');
const fs = require('fs');

let messagingInstance = null;
let firebaseApp = null;

// Look for service account in config/ or backend root
const possiblePaths = [
  path.join(__dirname, 'firebase-service-account.json'),
  path.join(__dirname, '..', 'surgeon-search-39aac-firebase-adminsdk-fbsvc-6d6127f2e3.json'),
  path.join(__dirname, '..', 'firebase-service-account.json')
];

let serviceAccountPath = null;
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    serviceAccountPath = p;
    break;
  }
}

try {
  if (serviceAccountPath) {
    const serviceAccount = require(serviceAccountPath);
    if (!admin.getApps().length) {
      firebaseApp = admin.initializeApp({
        credential: admin.cert(serviceAccount),
      });
    } else {
      firebaseApp = admin.getApp();
    }
    messagingInstance = getMessaging(firebaseApp);
    console.log(`✅ Firebase Admin SDK initialized successfully using ${path.basename(serviceAccountPath)}`);
  } else {
    console.warn('⚠️  Firebase service account key file not found. Place it in config/firebase-service-account.json');
    if (!admin.getApps().length) {
      firebaseApp = admin.initializeApp();
    } else {
      firebaseApp = admin.getApp();
    }
    messagingInstance = getMessaging(firebaseApp);
  }
} catch (error) {
  console.error('🚨 Firebase Admin initialization error:', error.message);
}

module.exports = {
  admin,
  firebaseApp,
  getMessaging: () => messagingInstance,
};
