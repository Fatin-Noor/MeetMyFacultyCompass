import mongoose from 'mongoose';
export default mongoose.model('Announcement', new mongoose.Schema({ title: { type: String, required: true }, description: { type: String, required: true }, category: { type: String, default: 'General' }, attachmentUrl: { type: String, default: '' }, author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true } }, { timestamps: true }));
