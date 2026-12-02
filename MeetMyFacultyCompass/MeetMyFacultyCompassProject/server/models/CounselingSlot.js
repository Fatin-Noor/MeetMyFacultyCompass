import mongoose from 'mongoose';
export default mongoose.model('CounselingSlot', new mongoose.Schema({ faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, date: { type: Date, required: true }, startTime: { type: String, required: true }, endTime: { type: String, required: true }, isBooked: { type: Boolean, default: false } }, { timestamps: true }));
