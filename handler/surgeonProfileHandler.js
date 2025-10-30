const SurgeonProfile = require("../models/surgeonprofile");

const getProfileInfoHandler = async (profile_id) => {
  const profile = await SurgeonProfile.findOne(
    { profile_id: profile_id },
    {
      fullName: 1,
      profilePicture: 1,
      summaryProfile: 1,
      speciality: 1,
      workExperience: 1,
    }
  );

  if (!profile) return null;

  const workExperience = profile.workExperience.map(exp => ({
    designation: exp.designation,
    healthcareOrganization: exp.healthcareOrganization,
    from: exp.from ? new Date(exp.from).getFullYear() : null,
    to: exp.to ? new Date(exp.to).getFullYear() : null,
    location: exp.location,
  }));

  const profilePicUrl = profile.profilePicture
    ? `https://surgeon-search.onrender.com/${profile.profilePicture}`
    : null;

  return {
    fullName: profile.fullName,
    profilePicture: profilePicUrl,
    about: profile.summaryProfile,
    speciality: profile.speciality,
    workExperience,
  };
};

module.exports = { getProfileInfoHandler };
