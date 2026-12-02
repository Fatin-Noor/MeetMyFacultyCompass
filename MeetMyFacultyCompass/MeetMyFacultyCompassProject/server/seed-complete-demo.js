import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';

import User from './models/User.js';
import Announcement from './models/Announcement.js';
import Meeting from './models/Meeting.js';
import Concern from './models/Concern.js';
import CounselingSlot from './models/CounselingSlot.js';
import MeetingRequest from './models/MeetingRequest.js';
import Resource from './models/Resource.js';
import Feedback from './models/Feedback.js';
import SupportRequest from './models/SupportRequest.js';
import FacultyAvailability from './models/FacultyAvailability.js';
import ConnectionRequest from './models/ConnectionRequest.js';
import ForumPost from './models/ForumPost.js';
import ResourceAccessRequest from './models/ResourceAccessRequest.js';
import AcademicTask from './models/AcademicTask.js';
import SupportCase from './models/SupportCase.js';
import Routine from './models/Routine.js';
import CounselingRequest from './models/CounselingRequest.js';

const DEMO_PASSWORD = 'Compass@123';
const demoEmails = [
  'ayesha.rahman@demo.edu',
  'tanvir.hasan@demo.edu',
  'nabila.karim@demo.edu',
  'farhan.chowdhury@demo.edu',
  'sadia.islam@demo.edu',
  'student1@demo.edu',
  'student2@demo.edu',
  'student3@demo.edu',
  'admin@demo.edu'
];

const now = new Date();
const daysFromNow = (days) => new Date(now.getTime() + days * 86400000);
const dayAt = (days, hour = 10, minute = 0) => {
  const d = daysFromNow(days);
  d.setHours(hour, minute, 0, 0);
  return d;
};

try {
  await connectDB();

  // Only remove records belonging to these demo accounts. Other database records are preserved.
  const oldUsers = await User.find({ email: { $in: demoEmails } }).select('_id');
  const oldIds = oldUsers.map((u) => u._id);

  if (oldIds.length) {
    const [oldCases, oldRequests, oldResources] = await Promise.all([
      SupportCase.find({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }).select('_id'),
      SupportRequest.find({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }).select('_id'),
      Resource.find({ faculty: { $in: oldIds } }).select('_id')
    ]);
    const caseIds = oldCases.map((x) => x._id);
    const requestIds = oldRequests.map((x) => x._id);
    const resourceIds = oldResources.map((x) => x._id);

    await Promise.all([
      Announcement.deleteMany({ author: { $in: oldIds } }),
      Meeting.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }),
      Concern.deleteMany({ student: { $in: oldIds } }),
      CounselingSlot.deleteMany({ faculty: { $in: oldIds } }),
      MeetingRequest.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }),
      Resource.deleteMany({ faculty: { $in: oldIds } }),
      Feedback.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }),
      SupportRequest.deleteMany({ _id: { $in: requestIds } }),
      FacultyAvailability.deleteMany({ faculty: { $in: oldIds } }),
      ConnectionRequest.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }),
      ForumPost.deleteMany({ author: { $in: oldIds } }),
      ResourceAccessRequest.deleteMany({ $or: [{ student: { $in: oldIds } }, { resource: { $in: resourceIds } }] }),
      AcademicTask.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] }),
      SupportCase.deleteMany({ _id: { $in: caseIds } }),
      Routine.deleteMany({ faculty: { $in: oldIds } }),
      CounselingRequest.deleteMany({ $or: [{ student: { $in: oldIds } }, { faculty: { $in: oldIds } }] })
    ]);
    await User.deleteMany({ _id: { $in: oldIds } });
  }

  const password = await bcrypt.hash(DEMO_PASSWORD, 12);

  const facultyData = [
    {
      name: 'Dr. Ayesha Rahman', email: 'ayesha.rahman@demo.edu', designation: 'Associate Professor',
      department: 'Software Engineering', phone: '+8801700001001',
      academicQualifications: ['PhD in Computer Science', 'MSc in Software Engineering'],
      teachingExperience: ['8 years university teaching'],
      researchInterests: ['Algorithms', 'Data Structures', 'Artificial Intelligence'],
      publications: ['Efficient Learning Methods for Algorithm Education (Demo Journal, 2024)'],
      awardsAndScholarships: ['Best Faculty Mentor Award (2023)'],
      expertise: ['C++', 'Data Structures', 'Algorithms', 'Problem Solving'],
      coursesTaught: ['Data Structures', 'Design and Analysis of Algorithms'],
      supportTopics: ['Recursion', 'Trees', 'Graphs', 'Algorithm complexity'],
      availability: [{ day: 'Sunday', start: '10:00', end: '12:00' }, { day: 'Tuesday', start: '13:00', end: '15:00' }]
    },
    {
      name: 'Mr. Tanvir Hasan', email: 'tanvir.hasan@demo.edu', designation: 'Assistant Professor',
      department: 'Software Engineering', phone: '+8801700001002',
      academicQualifications: ['MSc in Computer Science and Engineering', 'BSc in CSE'],
      teachingExperience: ['6 years university teaching'],
      researchInterests: ['Database Systems', 'Data Engineering'],
      expertise: ['SQL', 'Database Design', 'MongoDB', 'Data Modeling'],
      coursesTaught: ['Database Systems', 'Advanced Database Management'],
      supportTopics: ['SQL Joins', 'Normalization', 'MongoDB', 'ER Diagrams'],
      availability: [{ day: 'Monday', start: '11:00', end: '13:00' }, { day: 'Wednesday', start: '14:00', end: '16:00' }]
    },
    {
      name: 'Dr. Nabila Karim', email: 'nabila.karim@demo.edu', designation: 'Associate Professor',
      department: 'Software Engineering', phone: '+8801700001003',
      academicQualifications: ['PhD in Information Technology', 'MSc in Software Engineering'],
      teachingExperience: ['9 years university teaching'],
      researchInterests: ['Web Engineering', 'Human Computer Interaction'],
      publications: ['Usability Patterns in Modern Web Applications (Demo Publication, 2023)'],
      expertise: ['HTML', 'CSS', 'JavaScript', 'React', 'UI/UX'],
      coursesTaught: ['Web Engineering', 'Human Computer Interaction'],
      supportTopics: ['React', 'Frontend Development', 'Responsive Design', 'Usability'],
      availability: [{ day: 'Sunday', start: '13:00', end: '15:00' }, { day: 'Thursday', start: '10:00', end: '12:00' }]
    },
    {
      name: 'Mr. Farhan Chowdhury', email: 'farhan.chowdhury@demo.edu', designation: 'Senior Lecturer',
      department: 'Software Engineering', phone: '+8801700001004',
      academicQualifications: ['MSc in Cyber Security', 'BSc in Software Engineering'],
      teachingExperience: ['5 years university teaching'],
      researchInterests: ['Network Security', 'Secure Software Development'],
      expertise: ['Cyber Security', 'Cryptography', 'Secure SDLC', 'Network Security'],
      coursesTaught: ['Information System Security', 'Cryptography and Network Security'],
      supportTopics: ['Cryptography', 'Secure Coding', 'Authentication', 'Network Security'],
      availability: [{ day: 'Monday', start: '09:30', end: '11:30' }, { day: 'Wednesday', start: '12:30', end: '14:30' }]
    },
    {
      name: 'Ms. Sadia Islam', email: 'sadia.islam@demo.edu', designation: 'Lecturer',
      department: 'Software Engineering', phone: '+8801700001005',
      academicQualifications: ['MSc in Software Engineering', 'BSc in CSE'],
      teachingExperience: ['4 years university teaching'],
      researchInterests: ['Software Design', 'Agile Development', 'Software Testing'],
      expertise: ['Java', 'OOP', 'Design Patterns', 'Software Testing'],
      coursesTaught: ['Object Oriented Programming', 'Software Design Patterns', 'Software Testing'],
      supportTopics: ['OOP', 'SOLID Principles', 'Design Patterns', 'Unit Testing'],
      availability: [{ day: 'Tuesday', start: '10:00', end: '12:00' }, { day: 'Thursday', start: '13:00', end: '15:00' }]
    }
  ];

  const faculty = await User.create(facultyData.map((x) => ({
    ...x, password, role: 'faculty', accountStatus: 'approved', isActive: true, activeCaseLimit: 8
  })));

  const studentData = [
    {
      name: 'Fatin Noor Hoque', email: 'student1@demo.edu', studentId: 'SE-241-35-288',
      semester: '7th', section: 'A', phone: '+8801800002001',
      courses: ['Data Structures', 'Database Systems', 'Web Engineering', 'Software Design Patterns'],
      registeredCourses: ['SE-321', 'SE-322', 'SE-323', 'SE-324'],
      weakSubjects: ['Recursion', 'SQL Joins'], goals: ['Improve problem solving', 'Build a full-stack web project'],
      learningGoals: ['Practice algorithms weekly', 'Improve React skills'],
      supportPreference: 'Any', preferredMeetingTime: 'Weekdays, 11:00 AM–2:00 PM'
    },
    {
      name: 'Redoan Hasan Rafin', email: 'student2@demo.edu', studentId: 'SE-241-35-301',
      semester: '7th', section: 'A', phone: '+8801800002002',
      courses: ['Information System Security', 'Software Design Patterns', 'Database Systems'],
      registeredCourses: ['SE-325', 'SE-324', 'SE-322'],
      weakSubjects: ['Cryptography', 'SOLID Principles'], goals: ['Strengthen secure coding', 'Complete project documentation'],
      learningGoals: ['Solve cryptography exercises', 'Practice design patterns'],
      supportPreference: 'Online', preferredMeetingTime: 'Sunday and Tuesday afternoons'
    },
    {
      name: 'Deluwar Makib', email: 'student3@demo.edu', studentId: 'SE-241-35-315',
      semester: '7th', section: 'B', phone: '+8801800002003',
      courses: ['Object Oriented Programming', 'Data Structures', 'Web Engineering'],
      registeredCourses: ['SE-326', 'SE-321', 'SE-323'],
      weakSubjects: ['Java Interfaces', 'Trees'], goals: ['Improve Java programming', 'Submit assignments on time'],
      learningGoals: ['Review OOP concepts', 'Practice tree traversal'],
      supportPreference: 'In-person', preferredMeetingTime: 'Monday and Wednesday mornings'
    }
  ];

  const students = await User.create(studentData.map((x) => ({
    ...x, password, role: 'student', accountStatus: 'approved', department: 'Software Engineering', isActive: true
  })));

  const admin = await User.create({
    name: 'MeetMyFaculty Demo Administrator', email: 'admin@demo.edu', password,
    role: 'admin', accountStatus: 'approved', department: 'Administration',
    designation: 'System Administrator', isActive: true
  });

  // Course catalogue is represented by course codes, student registrations and Routine documents.
  const courseRows = [
    ['SE-321', 'Data Structures', faculty[0], '7th', 'A', 'Room 403', 'Sunday', '08:30', '10:00'],
    ['SE-322', 'Database Systems', faculty[1], '7th', 'A', 'Room 405', 'Sunday', '10:00', '11:30'],
    ['SE-323', 'Web Engineering', faculty[2], '7th', 'A', 'Lab 502', 'Monday', '08:30', '10:00'],
    ['SE-324', 'Software Design Patterns', faculty[4], '7th', 'A', 'Room 406', 'Monday', '10:00', '11:30'],
    ['SE-325', 'Information System Security', faculty[3], '7th', 'A', 'Room 407', 'Tuesday', '08:30', '10:00'],
    ['SE-326', 'Object Oriented Programming', faculty[4], '7th', 'B', 'Lab 501', 'Wednesday', '10:00', '11:30'],
    ['SE-327', 'Advanced Database Management', faculty[1], '7th', 'B', 'Room 408', 'Thursday', '11:30', '13:00'],
    ['SE-328', 'Human Computer Interaction', faculty[2], '7th', 'B', 'Studio 2', 'Thursday', '13:00', '14:30']
  ];
  await Routine.create(courseRows.map(([courseCode, courseTitle, teacher, semester, section, classroom, day, startTime, endTime]) => ({
    department: 'Software Engineering', semester, section, batch: '2022', courseCode, courseTitle,
    faculty: teacher._id, classroom, day, startTime, endTime
  })));

  const concerns = await Concern.create([
    { student: students[0]._id, course: 'Data Structures', category: 'Concept difficulty', urgency: 'High', description: 'I need help understanding recursion base cases and tree traversal.', detectedTopics: ['Recursion', 'Trees'], confirmedTopics: ['Recursion', 'Trees'], status: 'Matched' },
    { student: students[1]._id, course: 'Information System Security', category: 'Assignment support', urgency: 'Normal', description: 'I would like guidance on comparing classical encryption techniques.', detectedTopics: ['Cryptography'], confirmedTopics: ['Cryptography'], status: 'Submitted' },
    { student: students[2]._id, course: 'Object Oriented Programming', category: 'Programming help', urgency: 'Low', description: 'Please explain interfaces and polymorphism with a Java example.', detectedTopics: ['Java', 'OOP'], confirmedTopics: ['Java', 'OOP'], status: 'Matched' }
  ]);

  const supportRequests = await SupportRequest.create([
    {
      student: students[0]._id, faculty: faculty[0]._id, courseName: 'Data Structures',
      category: 'Concept difficulty', urgency: 'high',
      explanation: 'I am having difficulty tracing recursive calls and identifying base cases.',
      preferredContact: 'in_person', preferredTime: 'Sunday, 10:00 AM–12:00 PM',
      status: 'in_progress', facultyResponse: 'Please bring your recursion trace and we will work through it together.',
      messages: [
        { sender: students[0]._id, senderRole: 'student', text: 'I am stuck on the recursion worksheet.' },
        { sender: faculty[0]._id, senderRole: 'faculty', text: 'Please review the base case examples before our session.' }
      ]
    },
    {
      student: students[1]._id, faculty: faculty[3]._id, courseName: 'Information System Security',
      category: 'Assignment support', urgency: 'medium',
      explanation: 'I need feedback on my comparison of Caesar, Playfair and Hill ciphers.',
      preferredContact: 'online', preferredTime: 'Tuesday afternoon',
      status: 'accepted', facultyResponse: 'I can review your draft during the next consultation.'
    },
    {
      student: students[2]._id, faculty: faculty[4]._id, courseName: 'Object Oriented Programming',
      category: 'Programming help', urgency: 'low',
      explanation: 'I need help understanding Java interfaces and polymorphism.',
      preferredContact: 'either', preferredTime: 'Wednesday morning',
      status: 'pending'
    }
  ]);

  const cases = await SupportCase.create([
    {
      student: students[0]._id, faculty: faculty[0]._id, concern: concerns[0]._id,
      course: 'Data Structures', topic: 'Recursion and Trees', status: 'In Progress',
      events: [
        { action: 'Case created', detail: 'Student submitted an academic concern.', actor: students[0]._id },
        { action: 'Case accepted', detail: 'Faculty accepted the support case.', actor: faculty[0]._id }
      ],
      privateNotes: [{ text: 'Student understands iterative examples; focus on recursive call stack.', faculty: faculty[0]._id }],
      sessionSummary: { text: 'Reviewed base cases and recursive call tracing.', approved: true, approvedAt: now },
      tasks: [
        { title: 'Review recursion lecture', description: 'Read the lecture notes and examples.', dueDate: daysFromNow(3), status: 'Completed' },
        { title: 'Solve five recursion problems', description: 'Show the call stack for each solution.', dueDate: daysFromNow(6), status: 'In Progress' }
      ],
      resources: [{ title: 'Recursion practice notes', url: 'https://example.com/demo/recursion-notes', type: 'PDF' }]
    },
    {
      student: students[2]._id, faculty: faculty[4]._id, concern: concerns[2]._id,
      course: 'Object Oriented Programming', topic: 'Interfaces and Polymorphism', status: 'Accepted',
      events: [{ action: 'Case created', detail: 'Student requested OOP guidance.', actor: students[2]._id }]
    }
  ]);

  await Meeting.create([
    { student: students[0]._id, faculty: faculty[0]._id, supportCase: cases[0]._id, startsAt: dayAt(2, 10), durationMinutes: 90, meetingType: 'In-person', locationOrLink: 'Faculty Consultation Room 403', status: 'Confirmed', notes: 'Bring recursion worksheet.' },
    { student: students[2]._id, faculty: faculty[4]._id, supportCase: cases[1]._id, startsAt: dayAt(4, 11), durationMinutes: 90, meetingType: 'Online', locationOrLink: 'https://meet.example.com/demo-oop', status: 'Requested', notes: 'Java interface discussion.' }
  ]);

  await MeetingRequest.create([
    { student: students[1]._id, faculty: faculty[3]._id, supportRequest: supportRequests[1]._id, date: dayAt(5), startTime: '13:00', endTime: '14:30', meetingType: 'online', locationOrLink: 'https://meet.example.com/demo-security', reason: 'Review cryptography assignment', status: 'confirmed' },
    { student: students[2]._id, faculty: faculty[4]._id, supportRequest: supportRequests[2]._id, date: dayAt(6), startTime: '10:00', endTime: '11:30', meetingType: 'in_person', locationOrLink: 'Room 406', reason: 'Discuss Java interfaces', status: 'pending' }
  ]);

  const slots = await CounselingSlot.create([
    { faculty: faculty[0]._id, date: dayAt(3), startTime: '10:00', endTime: '11:30', isBooked: true },
    { faculty: faculty[1]._id, date: dayAt(4), startTime: '11:00', endTime: '12:30', isBooked: false },
    { faculty: faculty[2]._id, date: dayAt(5), startTime: '13:00', endTime: '14:30', isBooked: false }
  ]);
  await CounselingRequest.create([
    { student: students[0]._id, faculty: faculty[0]._id, slot: slots[0]._id, reason: 'Need help with recursion.', status: 'approved', facultyResponse: 'Confirmed. Please bring your worksheet.' },
    { student: students[1]._id, faculty: faculty[1]._id, slot: slots[1]._id, reason: 'Need help with SQL joins.', status: 'pending' }
  ]);

  await FacultyAvailability.create(faculty.flatMap((f, index) => [
    { faculty: f._id, date: dayAt(2 + index, 9), startTime: '09:00', endTime: '10:30', isBooked: false },
    { faculty: f._id, date: dayAt(3 + index, 13), startTime: '13:00', endTime: '14:30', isBooked: false }
  ]));

  await Resource.create([
    { title: 'Recursion and Tree Traversal Notes', description: 'Lecture notes and worked examples.', courseName: 'Data Structures', courseCode: 'SE-321', semester: '7th', section: 'A', resourceType: 'PDF', resourceUrl: 'https://example.com/demo/data-structures-notes.pdf', faculty: faculty[0]._id, isRestricted: false },
    { title: 'SQL Joins Practice Set', description: 'Practice INNER, LEFT and RIGHT joins.', courseName: 'Database Systems', courseCode: 'SE-322', semester: '7th', section: 'A', resourceType: 'PDF', resourceUrl: 'https://example.com/demo/sql-joins.pdf', faculty: faculty[1]._id, isRestricted: true },
    { title: 'React Component Workshop', description: 'A sample component-based frontend exercise.', courseName: 'Web Engineering', courseCode: 'SE-323', semester: '7th', section: 'A', resourceType: 'Link', resourceUrl: 'https://react.dev/learn', faculty: faculty[2]._id, isRestricted: false },
    { title: 'Classical Cryptography Slides', description: 'Caesar, Playfair and Hill cipher overview.', courseName: 'Information System Security', courseCode: 'SE-325', semester: '7th', section: 'A', resourceType: 'Slides', resourceUrl: 'https://example.com/demo/cryptography-slides.pdf', faculty: faculty[3]._id, isRestricted: false },
    { title: 'SOLID and Design Patterns Guide', description: 'A short guide to OOP design principles.', courseName: 'Software Design Patterns', courseCode: 'SE-324', semester: '7th', section: 'A', resourceType: 'PDF', resourceUrl: 'https://example.com/demo/solid-patterns.pdf', faculty: faculty[4]._id, isRestricted: true }
  ]);
  const createdResources = await Resource.find({ faculty: { $in: faculty.map((f) => f._id) } }).sort({ createdAt: 1 });
  await ResourceAccessRequest.create([
    { student: students[0]._id, resource: createdResources[1]._id, studentId: students[0].studentId, department: students[0].department, semester: students[0].semester, section: 'A', status: 'approved', facultyResponse: 'Access granted for this course.' },
    { student: students[2]._id, resource: createdResources[4]._id, studentId: students[2].studentId, department: students[2].department, semester: students[2].semester, section: 'B', status: 'pending' }
  ]);

  await ForumPost.create([
    {
      title: 'How do I trace recursive calls?',
      description: 'I understand the base case but get confused when the function calls itself. Can someone share a simple tracing method?',
      category: 'Question', author: students[0]._id,
      comments: [
        { user: faculty[0]._id, content: 'Write each call with its argument and return value in a small table.' },
        { user: students[1]._id, content: 'Drawing the call stack helped me a lot.' }
      ]
    },
    {
      title: 'Database Systems study group',
      description: 'Anyone interested in practising SQL joins together this weekend?',
      category: 'Discussion', author: students[1]._id,
      comments: [{ user: faculty[1]._id, content: 'Start with a small pair of related tables and compare the join outputs.' }]
    },
    {
      title: 'Consultation hours this week',
      description: 'Please check the faculty availability page before requesting a meeting.',
      category: 'Announcement', author: admin._id, pinned: true
    }
  ]);

  await Announcement.create([
    { title: 'Faculty consultation hours are open', description: 'Students can now submit support requests and meeting requests through the portal.', category: 'Academic', author: admin._id },
    { title: 'Web Engineering resource uploaded', description: 'The React component workshop resource is available in the Faculty Resource Hub.', category: 'Resource', author: faculty[2]._id },
    { title: 'Security assignment reminder', description: 'Please review the cryptography assignment instructions before submission.', category: 'Course', author: faculty[3]._id }
  ]);

  await ConnectionRequest.create([
    { student: students[0]._id, faculty: faculty[0]._id, courseName: 'Data Structures', reason: 'I would like academic mentoring in algorithms.', status: 'approved', facultyResponse: 'Connection approved. Feel free to ask course-related questions.' },
    { student: students[1]._id, faculty: faculty[3]._id, courseName: 'Information System Security', reason: 'I want guidance on cryptography topics.', status: 'pending' },
    { student: students[2]._id, faculty: faculty[4]._id, courseName: 'Object Oriented Programming', reason: 'I need help with Java and OOP.', status: 'recommended', facultyResponse: 'I recommend starting with the OOP practice resource.' }
  ]);

  await AcademicTask.create([
    {
      title: 'Recursion practice set', course: 'Data Structures',
      description: 'Solve five recursion problems and explain the base case for each.',
      dueDate: daysFromNow(5), priority: 'high', completionPercentage: 60,
      progressNote: 'Three out of five exercises completed.', status: 'in_progress',
      student: students[0]._id, faculty: faculty[0]._id,
      subtasks: [{ title: 'Review lecture notes', completed: true }, { title: 'Solve problems 1–3', completed: true }, { title: 'Solve problems 4–5', completed: false }, { title: 'Write reflection', completed: false }],
      progressHistory: [
        { percentage: 25, note: 'Started the worksheet.', updatedBy: students[0]._id, createdAt: daysFromNow(-2) },
        { percentage: 60, note: 'Completed three exercises.', updatedBy: students[0]._id, createdAt: now }
      ],
      submission: { url: '', description: 'Work in progress.', reviewStatus: 'not_submitted' }
    },
    {
      title: 'SQL joins worksheet', course: 'Database Systems',
      description: 'Complete exercises on INNER, LEFT, RIGHT and FULL joins.',
      dueDate: daysFromNow(7), priority: 'medium', completionPercentage: 100,
      progressNote: 'Worksheet submitted for review.', status: 'completed',
      student: students[1]._id, faculty: faculty[1]._id,
      subtasks: [{ title: 'Read join examples', completed: true }, { title: 'Complete INNER JOIN tasks', completed: true }, { title: 'Complete OUTER JOIN tasks', completed: true }],
      progressHistory: [{ percentage: 100, note: 'All tasks completed and submitted.', updatedBy: students[1]._id }],
      submission: { url: 'https://example.com/demo/sql-worksheet-submission', description: 'Completed SQL worksheet.', submittedAt: now, reviewStatus: 'submitted' }
    },
    {
      title: 'Java interface mini assignment', course: 'Object Oriented Programming',
      description: 'Create a small Java example demonstrating interfaces and polymorphism.',
      dueDate: daysFromNow(2), priority: 'urgent', completionPercentage: 20,
      progressNote: 'Created the interface; implementation is pending.', status: 'in_progress',
      student: students[2]._id, faculty: faculty[4]._id,
      subtasks: [{ title: 'Define interface', completed: true }, { title: 'Implement classes', completed: false }, { title: 'Write main method', completed: false }, { title: 'Test output', completed: false }],
      progressHistory: [{ percentage: 20, note: 'Interface defined.', updatedBy: students[2]._id }],
      submission: { reviewStatus: 'not_submitted' }
    },
    {
      title: 'Cryptography comparison report', course: 'Information System Security',
      description: 'Compare Caesar, Playfair and Hill ciphers with examples.',
      dueDate: daysFromNow(9), priority: 'medium', completionPercentage: 35,
      progressNote: 'Research and outline completed.', status: 'in_progress',
      student: students[1]._id, faculty: faculty[3]._id,
      subtasks: [{ title: 'Research Caesar cipher', completed: true }, { title: 'Research Playfair cipher', completed: true }, { title: 'Research Hill cipher', completed: false }, { title: 'Prepare comparison table', completed: false }],
      progressHistory: [{ percentage: 35, note: 'Outline and initial research done.', updatedBy: students[1]._id }]
    },
    {
      title: 'Responsive React page', course: 'Web Engineering',
      description: 'Build a responsive page with reusable React components.',
      dueDate: daysFromNow(12), priority: 'low', completionPercentage: 0,
      status: 'pending', student: students[0]._id, faculty: faculty[2]._id,
      subtasks: [{ title: 'Create layout', completed: false }, { title: 'Build components', completed: false }, { title: 'Test mobile layout', completed: false }]
    }
  ]);

  await Feedback.create([
    { student: students[0]._id, faculty: faculty[0]._id, supportCase: cases[0]._id, rating: 5, clarity: 5, comment: 'The recursion explanation was clear and practical.' }
  ]);

  console.log('\n================================================');
  console.log('Complete MeetMyFacultyCompass demo dataset created.');
  console.log('Users: 5 faculty + 3 students + 1 admin');
  console.log(`Password for every demo account: ${DEMO_PASSWORD}`);
  console.log('Faculty and student emails are listed in DEMO_DATASET_README.txt');
  console.log('Existing records unrelated to these demo accounts were preserved.');
  console.log('================================================\n');
} catch (error) {
  console.error('Demo dataset import failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
