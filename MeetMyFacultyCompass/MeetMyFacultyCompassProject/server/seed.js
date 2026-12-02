import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Concern from './models/Concern.js';
import SupportCase from './models/SupportCase.js';
import Meeting from './models/Meeting.js';
import Feedback from './models/Feedback.js';
import Routine from './models/Routine.js';
import CounselingSlot from './models/CounselingSlot.js';
import CounselingRequest from './models/CounselingRequest.js';
import Announcement from './models/Announcement.js';
import ForumPost from './models/ForumPost.js';
import Resource from './models/Resource.js';
import ResourceAccessRequest from './models/ResourceAccessRequest.js';
import ConnectionRequest from './models/ConnectionRequest.js';
import SupportRequest from './models/SupportRequest.js';
import AcademicTask from './models/AcademicTask.js';

await connectDB();
await Promise.all([AcademicTask.deleteMany({}), Feedback.deleteMany({}), Meeting.deleteMany({}), SupportCase.deleteMany({}), Concern.deleteMany({}), Routine.deleteMany({}), CounselingSlot.deleteMany({}), CounselingRequest.deleteMany({}), Announcement.deleteMany({}), ForumPost.deleteMany({}), Resource.deleteMany({}), ResourceAccessRequest.deleteMany({}), ConnectionRequest.deleteMany({}), SupportRequest.deleteMany({}), User.deleteMany({})]);
const password = await bcrypt.hash('Compass@123', 12);
const [student, student2, student3, pendingStudent, faculty1, faculty2, admin] = await User.create([
  { name: 'Demo Student', email: 'student@demo.edu', password, role: 'student', accountStatus: 'approved', department: 'Software Engineering', semester: '7th', studentId: 'SE-DEMO-001', courses: ['Data Structures', 'Database Systems', 'Web Engineering'], weakSubjects: ['Recursion', 'SQL Joins'], goals: ['Improve programming fundamentals'] },
  { name: 'Demo Student Two', email: 'student2@demo.edu', password, role: 'student', accountStatus: 'approved', department: 'Software Engineering', semester: '7th', studentId: 'SE-DEMO-002' },
  { name: 'Demo Student Three', email: 'student3@demo.edu', password, role: 'student', accountStatus: 'approved', department: 'Software Engineering', semester: '7th', studentId: 'SE-DEMO-003' },
  { name: 'Pending Demo Student', email: 'pending@demo.edu', password, role: 'student', accountStatus: 'pending', department: 'Software Engineering', studentId: 'SE-DEMO-004' },
  { name: 'Dr. Ayesha Rahman', email: 'faculty@demo.edu', password, role: 'faculty', accountStatus: 'approved', department: 'Software Engineering', coursesTaught: ['Data Structures', 'Algorithms'], expertise: ['Recursion', 'Linked Lists', 'Trees', 'C++'], supportTopics: ['Programming', 'Data Structures'], availability: [{ day: 'Sunday', start: '14:00', end: '16:00' }, { day: 'Tuesday', start: '11:00', end: '13:00' }] },
  { name: 'Mr. Tanvir Hasan', email: 'faculty2@demo.edu', password, role: 'faculty', accountStatus: 'approved', department: 'Software Engineering', coursesTaught: ['Database Systems', 'Web Engineering'], expertise: ['SQL', 'Normalization', 'MongoDB', 'React'], supportTopics: ['Database', 'Web Development'], availability: [{ day: 'Monday', start: '13:00', end: '15:00' }, { day: 'Wednesday', start: '10:00', end: '12:00' }] },
  { name: 'System Administrator', email: 'admin@demo.edu', password, role: 'admin', accountStatus: 'approved', department: 'Administration' }
]);
const concern = await Concern.create({ student: student._id, course: 'Data Structures', category: 'Concept difficulty', urgency: 'Normal', description: 'I am struggling with recursion and linked lists in C++.', detectedTopics: ['Recursion', 'Linked Lists', 'C++'], confirmedTopics: ['Recursion', 'Linked Lists', 'C++'], status: 'Matched' });
const supportCase = await SupportCase.create({ student: student._id, faculty: faculty1._id, concern: concern._id, course: concern.course, topic: 'Recursion, Linked Lists, C++', status: 'In Progress', events: [{ action: 'Case created', detail: 'Demo case created by seed script.', actor: student._id }, { action: 'Case accepted', detail: 'Faculty accepted the support case.', actor: faculty1._id }], tasks: [{ title: 'Review the recursion lecture', description: 'Review the introductory lecture notes.', status: 'Completed' }, { title: 'Solve five recursion problems', description: 'Practice base cases and recursive calls.', status: 'In Progress' }] });
await Meeting.create({ student: student._id, faculty: faculty1._id, supportCase: supportCase._id, startsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), meetingType: 'In-person', locationOrLink: 'Faculty consultation room', status: 'Confirmed' });
const slot = await CounselingSlot.create({ faculty: faculty1._id, date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), startTime: '14:00', endTime: '14:30' });
await CounselingRequest.create({ student: student._id, faculty: faculty1._id, slot: slot._id, reason: 'Need recursion guidance.', status: 'pending' });
await Routine.create({ department: 'Software Engineering', semester: '7th', section: 'A', batch: '2022', courseCode: 'SE-321', courseTitle: 'Data Structures', faculty: faculty1._id, classroom: 'Room 403', day: 'Sunday', startTime: '10:00', endTime: '11:30' });
await Announcement.create({ title: 'Demo consultation week', description: 'Faculty consultation slots are open.', category: 'Academic', author: admin._id });
const resource = await Resource.create({ title: 'Recursion practice sheet', description: 'Classroom demonstration resource.', courseName: 'Data Structures', courseCode: 'SE-321', semester: '7th', resourceType: 'PDF', resourceUrl: 'https://example.edu/recursion', faculty: faculty1._id, isRestricted: true });
await ForumPost.create({ title: 'Recursion discussion', description: 'Share your base-case questions here.', category: 'Question', author: student._id, comments: [{ user: faculty1._id, content: 'Start by identifying the smallest solvable problem.' }] });
await ResourceAccessRequest.create({ student: student._id, resource: resource._id, studentId: student.studentId, department: student.department, semester: student.semester, status: 'pending' });
await ConnectionRequest.create({ student: student._id, faculty: faculty1._id, courseName: 'Data Structures', reason: 'I need course mentoring.', status: 'pending' });
await SupportRequest.create({ student: student._id, faculty: faculty1._id, courseName: 'Data Structures', category: 'Concept difficulty', urgency: 'medium', explanation: 'I need help with recursion.', meetingType: 'either', status: 'pending' });
// Module 2 / Function 8 (Makib): mock progress records for the live MongoDB tracker.
await AcademicTask.create([
  { title: 'Recursion practice set', course: 'Data Structures', description: 'Solve five recursion problems and add one reflection note.', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), completionPercentage: 45, progressNote: 'Completed the first two exercises.', status: 'in_progress', student: student._id, faculty: faculty1._id },
  { title: 'SQL joins worksheet', course: 'Database Systems', description: 'Practice INNER, LEFT, and RIGHT joins.', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), completionPercentage: 0, status: 'pending', student: student2._id, faculty: faculty2._id },
  { title: 'Linked-list revision', course: 'Data Structures', description: 'Review insertion and deletion operations.', dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), completionPercentage: 100, progressNote: 'Revision completed.', status: 'completed', student: student3._id, faculty: faculty1._id }
]);
console.log('Seed complete. Demo accounts use password: Compass@123');
console.log('student@demo.edu | faculty@demo.edu | faculty2@demo.edu | admin@demo.edu');
process.exit(0);
