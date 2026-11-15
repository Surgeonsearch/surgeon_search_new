const SurgeonProfile = require("../models/surgeonprofile");

const getProfileInfoHandler = async (profile_id) => {
  const profile = await SurgeonProfile.findOne({ profile_id }).lean();

  if (!profile) return null;

  // Format work experience
  const workExperience = profile.workExperience?.map(exp => ({
    designation: exp.designation,
    healthcareOrganization: exp.healthcareOrganization,
    from: exp.from ? new Date(exp.from).getFullYear() : null,
    to: exp.to ? new Date(exp.to).getFullYear() : null,
    location: exp.location,
  })) || [];

  // Convert profile picture URL
  const profilePicUrl = profile.profilePicture
    ? `http://13.203.194.88:3000/${profile.profilePicture}`
    : null;

  // Return EVERYTHING from profile + formatted fields
  return {
    ...profile, // includes all original fields
    profilePicture: profilePicUrl,
    workExperience,
  };
};

module.exports = { getProfileInfoHandler };
