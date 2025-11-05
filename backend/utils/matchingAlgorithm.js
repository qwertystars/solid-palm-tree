exports.calculateMatchScore = (candidate, job) => {
  let score = 0;
  let maxScore = 100;

  // Skills matching (40 points)
  const skillScore = calculateSkillMatch(candidate.skills, job.mandatorySkills);
  score += skillScore * 0.4;

  // Experience matching (25 points)
  const experienceScore = calculateExperienceMatch(candidate.experience, job.yearsOfExperience);
  score += experienceScore * 0.25;

  // CGPA matching (15 points if important, otherwise redistribute)
  if (job.cgpaImportant) {
    const cgpaScore = calculateCGPAMatch(candidate.cgpa, job.minCgpa);
    score += cgpaScore * 0.15;
  } else {
    // Redistribute CGPA points to skills
    score += skillScore * 0.15;
  }

  // GitHub score (20 points)
  score += (candidate.githubScore || 0) * 0.2;

  return Math.round(Math.min(score, 100));
};

const calculateSkillMatch = (candidateSkills, requiredSkills) => {
  if (!requiredSkills || requiredSkills.length === 0) {
    return 100;
  }

  if (!candidateSkills || candidateSkills.length === 0) {
    return 0;
  }

  const normalizedCandidateSkills = candidateSkills.map(s => s.toLowerCase());
  const normalizedRequiredSkills = requiredSkills.map(s => s.toLowerCase());

  const matchedSkills = normalizedRequiredSkills.filter(skill =>
    normalizedCandidateSkills.some(cSkill =>
      cSkill.includes(skill) || skill.includes(cSkill)
    )
  );

  const matchPercentage = (matchedSkills.length / normalizedRequiredSkills.length) * 100;

  // Bonus points for having additional relevant skills
  const bonusSkills = normalizedCandidateSkills.length - matchedSkills.length;
  const bonus = Math.min(bonusSkills * 2, 10);

  return Math.min(matchPercentage + bonus, 100);
};

const calculateExperienceMatch = (candidateExp, requiredExp) => {
  if (requiredExp === 0) {
    return 100;
  }

  if (candidateExp >= requiredExp) {
    // Perfect match or overqualified
    const overqualification = candidateExp - requiredExp;
    if (overqualification > requiredExp) {
      // Significantly overqualified, slight penalty
      return 90;
    }
    return 100;
  } else {
    // Underqualified
    const percentage = (candidateExp / requiredExp) * 100;
    return Math.max(percentage, 0);
  }
};

const calculateCGPAMatch = (candidateCgpa, minCgpa) => {
  if (minCgpa === 0) {
    return 100;
  }

  if (candidateCgpa === 0) {
    return 50; // Unknown CGPA gets 50%
  }

  if (candidateCgpa >= minCgpa) {
    // Normalize to 100 (assuming max CGPA is 10)
    const maxCgpa = 10;
    const normalizedScore = ((candidateCgpa - minCgpa) / (maxCgpa - minCgpa)) * 100;
    return Math.min(normalizedScore + 50, 100); // Base 50 for meeting requirement
  } else {
    // Below minimum
    const percentage = (candidateCgpa / minCgpa) * 50;
    return Math.max(percentage, 0);
  }
};

exports.rankCandidates = (candidates) => {
  return candidates
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      if (b.githubScore !== a.githubScore) {
        return b.githubScore - a.githubScore;
      }
      return b.experience - a.experience;
    })
    .map((candidate, index) => ({
      ...candidate,
      rank: index + 1
    }));
};
