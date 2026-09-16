const { initializeApp, cert, getApps } = require('firebase-admin/app');
const env = require('./env');

let app = null;

function getFirebaseAdmin() {
  if (app) return app;

  // Agar pehle se koi app initialize ho chuka hai, wahi reuse karo
  const existingApps = getApps();
  if (existingApps.length) {
    app = existingApps[0];
    return app;
  }

  if (!env.firebase.projectId || !env.firebase.clientEmail || !env.firebase.privateKey) {
    throw new Error('Firebase credentials env me set nahi hain.');
  }

  // .env se aayi private key ko normalize karo - copy-paste karte waqt
  // extra quotes ya literal \n reh jaate hain, dono yahan handle karte hain
  let privateKey = env.firebase.privateKey.trim();
  if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
    privateKey = privateKey.slice(1, -1);
  }
  privateKey = privateKey.replace(/\\n/g, '\n');

  app = initializeApp({
    credential: cert({
      projectId: env.firebase.projectId,
      clientEmail: env.firebase.clientEmail,
      privateKey
    })
  });

  return app;
}

module.exports = getFirebaseAdmin;