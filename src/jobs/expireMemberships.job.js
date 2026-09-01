const Membership = require('../models/Membership');

// 1_month / 3_months memberships jinki expiresAt nikal chuki hai unhe
// isActive:false kar deta hai. till_marriage memberships (expiresAt: null)
// kabhi expire nahi hoti.
//
// Ye job automatically kahin schedule nahi hai (project me koi cron
// library - node-cron/agenda - already installed nahi thi, isliye nayi
// dependency add nahi ki). getStatus() membership.service.js me bhi
// on-read lazily expire karta hai, to yahan se sirf bulk cleanup hota hai.
// Wire karne ke liye server.js me ya ek cron lib ke saath:
//   setInterval(() => require('./jobs/expireMemberships.job').run(), 60 * 60 * 1000);
async function run() {
  const result = await Membership.updateMany(
    { isActive: true, expiresAt: { $ne: null, $lt: new Date() } },
    { $set: { isActive: false } }
  );
  console.log(`[jobs] expireMemberships: ${result.modifiedCount} membership(s) expired.`);
  return result.modifiedCount;
}

module.exports = { run };
