// Module 2 - Function 8: Faculty Meeting Management System
// Owner: Redoan Hasan Rafin
import mongoose from 'mongoose';
export default mongoose.model('FacultyAvailability', new mongoose.Schema({ faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, date: Date, startTime: String, endTime: String, isBooked: { type: Boolean, default: false } }, { timestamps: true }));
