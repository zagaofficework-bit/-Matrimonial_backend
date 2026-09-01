const mongoose = require('mongoose');

const { Schema } = mongoose;

// Duration keys jo frontend (Membership.jsx) already expect karta hai
const DURATIONS = ['1_month', '3_months', 'till_marriage'];

const durationPriceSchema = new Schema(
  {
    '1_month': { type: Number, default: 0 },
    '3_months': { type: Number, default: 0 },
    till_marriage: { type: Number, default: 0 }
  },
  { _id: false }
);

const planSchema = new Schema(
  {
    // 'id' jaisa slug frontend use karta hai (pro / pro_max / pro_supreme ya naya)
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    topSeller: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },

    // Pricing in paise, per duration - matches Membership.jsx's plan.pricing[duration]
    pricing: { type: durationPriceSchema, default: () => ({}) },

    // Features - check-type (bool) ya number-type (per duration)
    features: {
      contactSharing: { type: Boolean, default: false },
      engagePlus: { type: Boolean, default: false },
      goldBadge: { type: Boolean, default: false },
      contactDetails: { type: durationPriceSchema, default: () => ({}) },
      superInterest: { type: durationPriceSchema, default: () => ({}) },
      spotlights: { type: durationPriceSchema, default: () => ({}) }
    }
  },
  { timestamps: true }
);

planSchema.statics.DURATIONS = DURATIONS;

const Plan = mongoose.model('Plan', planSchema);
module.exports = Plan;
