const mongoose = require('mongoose');

const { Schema, model } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true },
  role: { type: String, enum: ['student', 'admin', 'recruiter'], default: 'student' },
  roll_no: { type: String, trim: true, sparse: true, unique: true },
  branch: String,
  cgpa: Number,
  active_backlogs: { type: Number, default: 0 },
  graduation_year: Number,
  phone: String,
  resume_path: String,
  skills: String
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const companySchema = new Schema({
  name: { type: String, required: true, trim: true },
  website: String,
  description: String
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

const roundSchema = new Schema({
  round_number: { type: Number, required: true },
  round_name: { type: String, required: true }
});

const driveSchema = new Schema({
  company_id: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true },
  drive_type: { type: String, enum: ['placement', 'internship'], required: true },
  description: String,
  min_cgpa: { type: Number, required: true, default: 0 },
  max_backlogs: { type: Number, required: true, default: 0 },
  eligible_branches: { type: String, required: true },
  package_lpa: Number,
  application_deadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'closed', 'completed'], default: 'open' },
  posted_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rounds: [roundSchema]
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
driveSchema.index({ status: 1, application_deadline: 1 });

const applicationSchema = new Schema({
  drive_id: { type: Schema.Types.ObjectId, ref: 'Drive', required: true },
  student_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['applied', 'shortlisted', 'rejected', 'offered'], default: 'applied' },
  current_round: { type: Number, default: 0 }
}, { timestamps: { createdAt: 'applied_at', updatedAt: 'updated_at' } });
applicationSchema.index({ drive_id: 1, student_id: 1 }, { unique: true });
applicationSchema.index({ status: 1 });

const interviewSchema = new Schema({
  application_id: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
  round_id: { type: Schema.Types.ObjectId, required: true },
  scheduled_at: { type: Date, required: true },
  mode: { type: String, enum: ['online', 'in-person'], default: 'online' },
  location_or_link: String,
  result: { type: String, enum: ['pending', 'pass', 'fail'], default: 'pending' }
}, { timestamps: true });

const notificationSchema = new Schema({
  user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['shortlist', 'interview', 'result', 'general'], default: 'general' },
  is_read: { type: Boolean, default: false }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });
notificationSchema.index({ user_id: 1, created_at: -1 });

module.exports = {
  User: model('User', userSchema),
  Company: model('Company', companySchema),
  Drive: model('Drive', driveSchema),
  Application: model('Application', applicationSchema),
  Interview: model('Interview', interviewSchema),
  Notification: model('Notification', notificationSchema)
};
