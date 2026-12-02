import mongoose from 'mongoose';

export const publicUser = (user) => ({
  id: user._id, name: user.name, email: user.email, role: user.role,
  accountStatus: user.accountStatus || 'approved', isActive: user.isActive !== false,
  department: user.department, semester: user.semester, studentId: user.studentId,
  phone: user.phone || '', profilePicture: user.profilePicture || '',
  personalWebpage: user.personalWebpage || '', preferredMeetingTime: user.preferredMeetingTime || '',
  courses: user.courses, weakSubjects: user.weakSubjects, goals: user.goals,
  supportPreference: user.supportPreference, expertise: user.expertise, designation: user.designation,
  academicQualifications: user.academicQualifications, teachingExperience: user.teachingExperience,
  researchInterests: user.researchInterests, publications: user.publications, awardsAndScholarships: user.awardsAndScholarships,
  coursesTaught: user.coursesTaught, supportTopics: user.supportTopics, technicalSkills: user.technicalSkills,
  availability: user.availability, activeCaseLimit: user.activeCaseLimit,
  createdAt: user.createdAt
});

export const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);
export const httpError = (message, status = 400) => Object.assign(new Error(message), { status });
export const caseFilterFor = (user) => user.role === 'admin' ? {} : user.role === 'faculty' ? { faculty: user._id } : { student: user._id };
export const canReadCase = (supportCase, user) => user.role === 'admin' || String(supportCase.student?._id || supportCase.student) === String(user._id) || String(supportCase.faculty?._id || supportCase.faculty) === String(user._id);
