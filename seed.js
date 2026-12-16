require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDatabase = require('./config/db');
const { Company, Drive, User } = require('./models');

async function seed() {
  await connectDatabase();
  const password_hash = await bcrypt.hash('admin123', 10);
  const admin = await User.findOneAndUpdate(
    { email: 'admin@college.edu' },
    { $setOnInsert: { name: 'Placement Officer', email: 'admin@college.edu', password_hash, role: 'admin' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const companySpecs = [
    { name: 'TechNova Systems', website: 'https://technova.example' },
    { name: 'BrightPath Analytics', website: 'https://brightpath.example' }
  ];
  const companies = await Promise.all(companySpecs.map(spec => Company.findOneAndUpdate(
    { name: spec.name }, { $setOnInsert: spec }, { upsert: true, new: true, setDefaultsOnInsert: true }
  )));
  const driveSpecs = [
    {
      company_id: companies[0]._id, title: 'Software Engineer Trainee', drive_type: 'placement',
      description: 'Full-stack development role for freshers.', min_cgpa: 7, max_backlogs: 0,
      eligible_branches: 'CSE,IT', package_lpa: 6.5, days: 14,
      rounds: ['Aptitude Test', 'Technical Interview', 'HR Interview']
    },
    {
      company_id: companies[1]._id, title: 'Data Analyst Intern', drive_type: 'internship',
      description: 'Summer internship in the analytics team.', min_cgpa: 6, max_backlogs: 1,
      eligible_branches: 'CSE,IT,ECE', package_lpa: 0.3, days: 21,
      rounds: ['Case Study', 'Interview']
    }
  ];

  for (const spec of driveSpecs) {
    const exists = await Drive.exists({ title: spec.title, company_id: spec.company_id });
    if (!exists) {
      const { days, rounds, ...fields } = spec;
      await Drive.create({
        ...fields,
        application_deadline: new Date(Date.now() + days * 24 * 60 * 60 * 1000),
        posted_by: admin._id,
        rounds: rounds.map((round_name, index) => ({ round_number: index + 1, round_name }))
      });
    }
  }
  console.log('Seed complete. Admin login: admin@college.edu / admin123');
  await require('mongoose').disconnect();
}

seed().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
