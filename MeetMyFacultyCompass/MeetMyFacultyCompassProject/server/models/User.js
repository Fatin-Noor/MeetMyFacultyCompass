import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['student', 'faculty', 'admin'], default: 'student' },
  accountStatus: { type: String, enum: ['pending', 'approved', 'rejected', 'inactive'], default: 'approved' },
  department: { type: String, default: 'Software Engineering' },
  phone: { type: String, default: '' },
  profilePicture: { type: String, default: '' },
  semester: { type: String, default: '' },
  studentId: { type: String, default: '' },
  courses: [{ type: String }],
  weakSubjects: [{ type: String }],
  goals: [{ type: String }],
  supportPreference: { type: String, enum: ['Any', 'In-person', 'Online'], default: 'Any' },
  registeredCourses: [{ type: String }],
  preferredMeetingTime: { type: String, default: '' },
  learningGoals: [{ type: String }],
  preferredSupportType: { type: String, default: '' },
  designation: { type: String, default: '' },
  personalWebpage: { type: String, default: '' },
  academicQualifications: [{ type: String }],
  trainingExperience: [{ type: String }],
  teachingExperience: [{ type: String }],
  researchInterests: [{ type: String }],
  publications: [{ type: String }],
  awardsAndScholarships: [{ type: String }],
  previousEmployment: [{ type: String }],
  expertise: [{ type: String }],
  coursesTaught: [{ type: String }],
  supportTopics: [{ type: String }],
  availability: [{ day: String, start: String, end: String }],
  activeCaseLimit: { type: Number, default: 8 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
