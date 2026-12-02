import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['student', 'faculty', 'admin'], required: true },
  text: { type: String, required: true, trim: true, maxlength: 3000 },
  createdAt: { type: Date, default: Date.now }
});

const supportRequestSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  courseName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  urgency: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  explanation: { type: String, required: true, trim: true, maxlength: 5000 },
  preferredContact: { type: String, enum: ['online', 'in_person', 'either'], default: 'either' },
  preferredTime: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'under_review', 'accepted', 'rejected', 'more_information_needed', 'in_progress', 'resolved', 'closed'], default: 'pending', index: true },
  facultyResponse: { type: String, default: '', maxlength: 3000 },
  messages: { type: [messageSchema], default: [] },
  lastActivityAt: { type: Date, default: Date.now }
}, { timestamps: true });

supportRequestSchema.index({ faculty: 1, status: 1, createdAt: -1 });
export default mongoose.model('SupportRequest', supportRequestSchema);
