// Module 2 - Function 8: Faculty Meeting Management System
// Owner: Redoan Hasan Rafin
import mongoose from 'mongoose';
export default mongoose.model('MeetingRequest', new mongoose.Schema({ student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, supportRequest: { type: mongoose.Schema.Types.ObjectId, ref: 'SupportRequest' }, date: Date, startTime: String, endTime: String, meetingType: { type: String, enum: ['online', 'in_person', 'either'], default: 'either' }, locationOrLink: String, reason: String, status: { type: String, enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'alternative_suggested'], default: 'pending' } }, { timestamps: true }));
