import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  supportCase: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportCase', required: true, unique: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  clarity: { type: Number, min: 1, max: 5, default: 5 },
  comment: { type: String, maxlength: 1200, default: '' }
}, { timestamps: true });

export default mongoose.model('Feedback', feedbackSchema);
