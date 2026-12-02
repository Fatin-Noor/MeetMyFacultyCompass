// Module 2 - Function 8: Academic Progress Tracker (Owner: Makib)
import mongoose from 'mongoose';

const progressEntrySchema = new mongoose.Schema({
  percentage: { type: Number, min: 0, max: 100, required: true },
  note: { type: String, default: '', maxlength: 2000 },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const subtaskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false }
});

const submissionSchema = new mongoose.Schema({
  url: { type: String, default: '' },
  description: { type: String, default: '', maxlength: 2000 },
  submittedAt: Date,
  reviewStatus: { type: String, enum: ['not_submitted', 'submitted', 'accepted', 'revision_requested'], default: 'not_submitted' },
  facultyFeedback: { type: String, default: '', maxlength: 3000 },
  reviewedAt: Date
}, { _id: false });

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  course: { type: String, required: true, default: 'General academic support' },
  description: { type: String, default: '' },
  dueDate: Date,
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  completionPercentage: { type: Number, min: 0, max: 100, default: 0 },
  progressNote: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'in_progress', 'completed'], default: 'pending' },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subtasks: [subtaskSchema],
  progressHistory: [progressEntrySchema],
  submission: { type: submissionSchema, default: () => ({}) },
  supportRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportRequest' }
}, { timestamps: true });

schema.index({ faculty: 1, student: 1, dueDate: 1 });
export default mongoose.model('AcademicTask', schema);
