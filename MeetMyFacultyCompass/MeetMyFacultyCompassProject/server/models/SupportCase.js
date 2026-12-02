import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  action: String,
  detail: String,
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
}, { _id: false });
const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  dueDate: { type: Date },
  status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' }
});
const resourceSchema = new mongoose.Schema({ title: String, url: String, type: String });

const supportCaseSchema = new mongoose.Schema({
  caseCode: { type: String, unique: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  concern: { type: mongoose.Schema.Types.ObjectId, ref: 'Concern', required: true },
  course: String,
  topic: String,
  status: { type: String, enum: ['Submitted', 'Under Review', 'Accepted', 'In Progress', 'Resolved', 'Reopened', 'Declined'], default: 'Submitted' },
  events: [eventSchema],
  privateNotes: [{ text: String, faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, createdAt: { type: Date, default: Date.now } }],
  sessionSummary: { text: String, approved: { type: Boolean, default: false }, approvedAt: Date },
  tasks: [taskSchema],
  resources: [resourceSchema],
  lastFacultyResponseAt: Date,
  escalatedAt: Date
}, { timestamps: true });

supportCaseSchema.pre('save', function(next) {
  if (!this.caseCode) this.caseCode = `MMC-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  next();
});

export default mongoose.model('SupportCase', supportCaseSchema);
