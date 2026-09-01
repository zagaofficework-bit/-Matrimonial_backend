const User = require("../models/User");
const Profile = require("../models/Profile");

// "Hindu,Sikh" -> ["Hindu", "Sikh"]. Single value bhi isse guzarne par
// ["Hindu"] ban jaata hai, jo $in ke saath waisa hi kaam karta hai jaisa
// pehle exact-match karta tha - koi regression nahi.
function toArrayFilter(value) {
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

// Opposite gender ka default nikalne ke liye helper.
// male -> female, female -> male, other/unknown -> undefined (filter na lage)
function oppositeGender(gender) {
  if (gender === "male") return "female";
  if (gender === "female") return "male";
  return undefined;
}

const searchProfiles = async (filters, currentUserId, currentUserGender) => {
  const {
    ageMin,
    ageMax,
    heightMin,
    heightMax,

    religion,
    caste,
    motherTongue,

    education,
    occupation,

    incomeMin,
    incomeMax,

    city,
    state,
    country,

    maritalStatus,
    gender,

    page = 1,
    limit = 10
  } = filters;

  // -----------------------------------------
  // USER QUERY
  // -----------------------------------------

  const userQuery = {};

  // Exclude current logged-in user
  if (currentUserId) {
    userQuery._id = {
      $ne: currentUserId
    };
  }

  // Gender filter
  // Agar user ne explicitly gender filter diya hai to wahi use karo.
  // Warna default: opposite gender of the logged-in user (agar pata hai).
  if (gender) {
    userQuery.gender = gender;
  } else {
    const defaultGender = oppositeGender(currentUserGender);
    if (defaultGender) {
      userQuery.gender = defaultGender;
    }
  }

  // -----------------------------------------
  // AGE FILTER
  // Age is calculated from DOB
  // -----------------------------------------

  if (ageMin || ageMax) {
    const today = new Date();

    userQuery.dob = {};

    // Example:
    // ageMin = 25
    // User must not be younger than 25
    if (ageMin !== undefined) {
      const maxDob = new Date(
        today.getFullYear() - Number(ageMin),
        today.getMonth(),
        today.getDate()
      );

      userQuery.dob.$lte = maxDob;
    }

    // Example:
    // ageMax = 30
    // User must not be older than 30
    if (ageMax !== undefined) {
      const minDob = new Date(
        today.getFullYear() - Number(ageMax) - 1,
        today.getMonth(),
        today.getDate() + 1
      );

      userQuery.dob.$gte = minDob;
    }
  }

  // Only active users
 // Exclude suspended/deleted users (same convention as profile.service.js's browseProfiles)
userQuery.status = { $nin: ['suspended', 'deleted'] };

  // Don't show suspended users
  userQuery.isSuspended = {
    $ne: true
  };

  // Don't show deleted users
  userQuery.isDeleted = {
    $ne: true
  };

  // -----------------------------------------
  // FIND USERS
  // -----------------------------------------

  const users = await User.find(userQuery)
    .select("_id gender dob profileType")
    .lean();

  if (!users.length) {
    return {
      profiles: [],
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: 0,
        totalPages: 0
      }
    };
  }

  const userIds = users.map((user) => user._id);

  // -----------------------------------------
  // PROFILE QUERY
  // -----------------------------------------

  const profileQuery = {
    user: {
      $in: userIds
    }
  };

  // Height
  if (heightMin !== undefined || heightMax !== undefined) {
    profileQuery.height = {};

    if (heightMin !== undefined) {
      profileQuery.height.$gte = Number(heightMin);
    }

    if (heightMax !== undefined) {
      profileQuery.height.$lte = Number(heightMax);
    }
  }

  // Religion - multi-select, comma list -> $in
  if (religion) {
    profileQuery.religion = { $in: toArrayFilter(religion) };
  }

  // Caste - multi-select, comma list -> $in
  if (caste) {
    profileQuery.caste = { $in: toArrayFilter(caste) };
  }

  // Mother Tongue - multi-select, comma list -> $in
  if (motherTongue) {
    profileQuery.motherTongue = { $in: toArrayFilter(motherTongue) };
  }

  // Education - multi-select, comma list -> $in
  if (education) {
    profileQuery.education = { $in: toArrayFilter(education) };
  }

  // Occupation - multi-select, comma list -> $in
  if (occupation) {
    profileQuery.occupation = { $in: toArrayFilter(occupation) };
  }

  // Annual Income
  if (incomeMin !== undefined || incomeMax !== undefined) {
    profileQuery.annualIncome = {};

    if (incomeMin !== undefined) {
      profileQuery.annualIncome.$gte = Number(incomeMin);
    }

    if (incomeMax !== undefined) {
      profileQuery.annualIncome.$lte = Number(incomeMax);
    }
  }

  // City - free-text search bar, case-insensitive partial match
  // (exact match pehle case/spacing mismatch par bhi 0 results deta tha)
  if (city) {
    profileQuery.city = { $regex: city.trim(), $options: "i" };
  }

  // State - multi-select, comma list -> $in
  if (state) {
    profileQuery.state = { $in: toArrayFilter(state) };
  }

  // Country
  if (country) {
    profileQuery.country = country;
  }

  // Marital Status - multi-select, comma list -> $in
  if (maritalStatus) {
    profileQuery.maritalStatus = { $in: toArrayFilter(maritalStatus) };
  }

  // -----------------------------------------
  // PAGINATION
  // -----------------------------------------

  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  const skip = (pageNumber - 1) * limitNumber;

  // -----------------------------------------
  // FETCH PROFILES
  // -----------------------------------------

 const profiles = await Profile.find(profileQuery)
    .populate('user', 'name gender dob')   // ProfileCard ko name/dob/_id (Connect button ke liye) chahiye - pehle populate hi nahi ho raha tha
    .skip(skip)
    .limit(limitNumber)
    .sort({
      createdAt: -1
    })
    .lean();

  // -----------------------------------------
  // TOTAL COUNT
  // -----------------------------------------

  const total = await Profile.countDocuments(profileQuery);

  // -----------------------------------------
  // RETURN RESULT
  // -----------------------------------------

  return {
    profiles,

    pagination: {
      page: pageNumber,
      limit: limitNumber,
      total,
      totalPages: Math.ceil(total / limitNumber)
    }
  };
};

module.exports = {
  searchProfiles
};