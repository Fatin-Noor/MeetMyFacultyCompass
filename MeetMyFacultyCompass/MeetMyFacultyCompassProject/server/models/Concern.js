import mongoose from 'mongoose';

const concernSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['support', 'anonymous'], default: 'support' },
  course: { type: String, required: true },
  category: { type: String, required: true },
  urgency: { type: String, enum: ['Low', 'Normal', 'High'], default: 'Normal' },
  description: { type: String, required: true, maxlength: 3000 },
  detectedTopics: [{ type: String }],
  confirmedTopics: [{ type: String }],
  anonymousAlias: { type: String, default: 'Anonymous student' },
  facultyResponse: { type: String, default: '' },
  respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  respondedAt: Date,
  status: { type: String, enum: ['Submitted', 'Matched', 'Converted', 'Closed'], default: 'Submitted' }
}, { timestamps: true });

export default mongoose.model('Concern', concernSchema);
