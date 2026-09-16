const { getAuth } = require('firebase-admin/auth');
const getFirebaseAdmin = require('../config/firebase');
const ApiError = require('../utils/ApiError');

async function verifyFirebaseToken(idToken) {
  const app = getFirebaseAdmin();

  let decoded;
  try {
    decoded = await getAuth(app).verifyIdToken(idToken);
  } catch (err) {
    throw new ApiError(401, 'Phone verification invalid or expired.', 'INVALID_FIREBASE_TOKEN');
  }

  if (!decoded.phone_number) {
    throw new ApiError(400, 'This token does not contain a phone number.', 'PHONE_NOT_IN_TOKEN');
  }

  return {
    phoneNumber: decoded.phone_number,
    firebaseUid: decoded.uid
  };
}

function normalizePhone(phone) {
  return String(phone).replace(/\D/g, '').slice(-10);
}

module.exports = { verifyFirebaseToken, normalizePhone };