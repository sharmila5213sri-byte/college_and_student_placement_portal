// Core eligibility engine — used both to filter which drives a student can see/apply to,
// and to validate an application server-side (never trust the frontend filter alone).
function isEligible(student, drive) {
  const eligibleBranches = String(drive.eligible_branches || '').split(',').map(b => b.trim().toUpperCase());
  const reasons = [];

  if (Number(student.cgpa) < Number(drive.min_cgpa)) {
    reasons.push(`CGPA ${student.cgpa} is below the required ${drive.min_cgpa}`);
  }
  if (Number(student.active_backlogs) > Number(drive.max_backlogs)) {
    reasons.push(`${student.active_backlogs} active backlog(s) exceed the allowed ${drive.max_backlogs}`);
  }
  if (!eligibleBranches.includes(String(student.branch || '').toUpperCase())) {
    reasons.push(`Branch ${student.branch} is not eligible for this drive`);
  }

  return { eligible: reasons.length === 0, reasons };
}

module.exports = { isEligible };
