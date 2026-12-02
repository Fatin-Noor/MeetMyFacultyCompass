import mongoose from 'mongoose';

const meetingSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  supportCase: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportCase', required: true },
  startsAt: { type: Date, required: true },
  durationMinutes: { type: Number, min: 15, max: 180, default: 30 },
  meetingType: { type: String, enum: ['In-person', 'Online'], default: 'In-person' },
  locationOrLink: { type: String, default: '' },
  status: { type: String, enum: ['Requested', 'Confirmed', 'Completed', 'Cancelled'], default: 'Requested' },
  notes: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Meeting', meetingSchema);
