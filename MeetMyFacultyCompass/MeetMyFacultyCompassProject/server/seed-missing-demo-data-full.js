import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import FacultyRating from './models/FacultyRating.js';
import StudentPrivateReview from './models/StudentPrivateReview.js';
import FacultySearchHistory from './models/FacultySearchHistory.js';
import Notification from './models/Notification.js';
import Resource from './models/Resource.js';
import ForumPost from './models/ForumPost.js';

/*
 * Safe, additive demo-data supplement.
 * - Does not delete or overwrite existing users or application records.
 * - Requires the existing MeetMyFaculty demo accounts to be present.
 * - Uses stable keys / existence checks so rerunning it does not duplicate data.
 * - All records are clearly fictional demonstration data.
 */

const DEMO_EMAILS = [
  'ayesha.rahman@demo.edu', 'tanvir.hasan@demo.edu',
  'nabila.karim@demo.edu', 'farhan.chowdhury@demo.edu',
  'sadia.islam@demo.edu', 'student1@demo.edu',
  'student2@demo.edu', 'student3@demo.edu', 'admin@demo.edu'
];

const run = async () => {
  await connectDB();
  const users = await User.find({ email: { $in: DEMO_EMAILS } });
  const byEmail = new Map(users.map((u) => [u.email, u]));
  const missing = DEMO_EMAILS.filter((email) => !byEmail.has(email));
  if (missing.length) {
    throw new Error(`Demo accounts are missing. Run the approved demo-account setup first: ${missing.join(', ')}`);
  }

  const student1 = byEmail.get('student1@demo.edu');
  const student2 = byEmail.get('student2@demo.edu');
  const student3 = byEmail.get('student3@demo.edu');
  const ayesha = byEmail.get('ayesha.rahman@demo.edu');
  const tanvir = byEmail.get('tanvir.hasan@demo.edu');
  const nabila = byEmail.get('nabila.karim@demo.edu');
  const farhan = byEmail.get('farhan.chowdhury@demo.edu');
  const sadia = byEmail.get('sadia.islam@demo.edu');
  const admin = byEmail.get('admin@demo.edu');

  const counts = { facultyRatings: 0, privateStudentReviews: 0, facultySearchHistory: 0, notifications: 0, function10Resources: 0, function10ForumPosts: 0 };

  // Function 11: students' anonymous-to-faculty star ratings (no comments or student-facing identity fields).
  const ratingRows = [
    { student: student1, faculty: ayesha, courseName: 'Data Structures', rating: 5 },
    { student: student2, faculty: farhan, courseName: 'Information System Security', rating: 4 },
    { student: student3, faculty: sadia, courseName: 'Object Oriented Programming', rating: 5 },
    { student: student1, faculty: nabila, courseName: 'Web Engineering', rating: 4 },
    { student: student2, faculty: tanvir, courseName: 'Database Systems', rating: 5 }
  ];
  for (const row of ratingRows) {
    const exists = await FacultyRating.exists({ student: row.student._id, faculty: row.faculty._id, courseName: row.courseName });
    if (!exists) {
      await FacultyRating.create({ student: row.student._id, faculty: row.faculty._id, courseName: row.courseName, rating: row.rating });
      counts.facultyRatings++;
    }
  }

  // Function 11: confidential faculty-only student reviews. These are fictional examples.
  const privateReviewRows = [
    { faculty: ayesha, student: student1, courseName: 'Data Structures', academicPerformance: 'Consistently completes practice work and demonstrates good progress in recursion.', participation: 'Participates actively in consultation sessions.', communication: 'Explains questions clearly and responds constructively to feedback.', workExperience: 'Completed the recursion practice set with minor guidance.', achievements: 'Improved problem-solving accuracy during the term.', notes: 'Demo-only confidential faculty review.' },
    { faculty: farhan, student: student2, courseName: 'Information System Security', academicPerformance: 'Shows a developing understanding of classical cryptography concepts.', participation: 'Asks relevant questions during support sessions.', communication: 'Provides clear written explanations.', workExperience: 'Prepared a comparison outline for Caesar, Playfair and Hill ciphers.', achievements: 'Completed the initial research milestone.', notes: 'Demo-only confidential faculty review.' },
    { faculty: sadia, student: student3, courseName: 'Object Oriented Programming', academicPerformance: 'Understands basic classes and is improving in interfaces and polymorphism.', participation: 'Engages in code review discussions.', communication: 'Communicates blockers and progress appropriately.', workExperience: 'Created an initial Java interface implementation.', achievements: 'Completed the interface design milestone.', notes: 'Demo-only confidential faculty review.' }
  ];
  for (const row of privateReviewRows) {
    const exists = await StudentPrivateReview.exists({ faculty: row.faculty._id, student: row.student._id, courseName: row.courseName });
    if (!exists) {
      await StudentPrivateReview.create({ ...row, faculty: row.faculty._id, student: row.student._id });
      counts.privateStudentReviews++;
    }
  }

  // Function 9: example natural-language search history for students.
  const searchRows = [
    { student: student1, searchText: 'I need help understanding recursion, linked lists and tree traversal.', course: 'Data Structures', department: 'Software Engineering', expertiseFilter: 'Data Structures', researchFilter: 'Algorithms', detectedTopics: ['recursion', 'linked lists', 'trees'], feedback: 'helpful' },
    { student: student2, searchText: 'I am struggling with classical cryptography and secure coding concepts.', course: 'Information System Security', department: 'Software Engineering', expertiseFilter: 'Cryptography', researchFilter: 'Network Security', detectedTopics: ['cryptography', 'secure coding'], feedback: '' },
    { student: student3, searchText: 'Please recommend a faculty member who can explain Java interfaces and SOLID principles.', course: 'Object Oriented Programming', department: 'Software Engineering', expertiseFilter: 'Java', researchFilter: 'Software Design', detectedTopics: ['java', 'interfaces', 'solid principles'], feedback: 'helpful' }
  ];
  for (const row of searchRows) {
    const exists = await FacultySearchHistory.exists({ student: row.student._id, searchText: row.searchText });
    if (!exists) {
      await FacultySearchHistory.create({ ...row, student: row.student._id });
      counts.facultySearchHistory++;
    }
  }

  // Function 10: additional searchable learning resources for Smart Course Help.
  // These use the existing Resource model and remain unrestricted for student discovery.
  const smartCourseResources = [
    { title: 'Recursion Worked Examples and Practice Sheet', description: 'Step-by-step recursion traces, base cases, call-stack diagrams and practice problems.', courseName: 'Data Structures', courseCode: 'SE-321', semester: '7th', section: 'A', resourceType: 'PDF', resourceUrl: 'https://example.com/demo/recursion-worked-examples.pdf', faculty: ayesha._id, isRestricted: false },
    { title: 'Linked Lists and Tree Traversal Lecture', description: 'A demo lecture resource covering singly linked lists, binary trees, inorder, preorder and postorder traversal.', courseName: 'Data Structures', courseCode: 'SE-321', semester: '7th', section: 'A', resourceType: 'Recorded Lecture', resourceUrl: 'https://example.com/demo/linked-lists-tree-traversal', faculty: ayesha._id, isRestricted: false },
    { title: 'SQL Joins and Normalization Practice', description: 'Practice INNER and OUTER joins, keys and normalization with worked database examples.', courseName: 'Database Systems', courseCode: 'SE-322', semester: '7th', section: 'A', resourceType: 'Practice Problems', resourceUrl: 'https://example.com/demo/sql-joins-normalization.pdf', faculty: tanvir._id, isRestricted: false },
    { title: 'React Components and State Notes', description: 'Introductory notes and exercises on reusable React components, props, state and responsive interfaces.', courseName: 'Web Engineering', courseCode: 'SE-323', semester: '7th', section: 'A', resourceType: 'Faculty Notes', resourceUrl: 'https://react.dev/learn', faculty: nabila._id, isRestricted: false },
    { title: 'Cryptography Algorithms Practice Pack', description: 'Demo learning pack for Caesar, Playfair, Hill cipher and transposition exercises.', courseName: 'Information System Security', courseCode: 'SE-325', semester: '7th', section: 'A', resourceType: 'Practice Problems', resourceUrl: 'https://example.com/demo/cryptography-practice-pack.pdf', faculty: farhan._id, isRestricted: false },
    { title: 'SOLID Principles and Java Interfaces Notes', description: 'Examples explaining interfaces, polymorphism and SOLID principles in Java.', courseName: 'Object Oriented Programming', courseCode: 'SE-326', semester: '7th', section: 'B', resourceType: 'Slides', resourceUrl: 'https://example.com/demo/java-solid-interfaces.pdf', faculty: sadia._id, isRestricted: false }
  ];
  for (const row of smartCourseResources) {
    const exists = await Resource.exists({ title: row.title, faculty: row.faculty });
    if (!exists) {
      await Resource.create(row);
      counts.function10Resources++;
    }
  }

  // Function 10: relevant academic forum discussions for Smart Course Help to discover.
  const smartCoursePosts = [
    { title: 'Tips for understanding recursion and call stacks', description: 'A course discussion with examples of base cases, recursive calls and tracing return values.', category: 'Question', author: ayesha._id, comments: [{ user: student1._id, content: 'The call-stack table helped me follow each recursive step.' }] },
    { title: 'How to choose the correct SQL JOIN?', description: 'Discussion about INNER, LEFT and RIGHT JOIN use cases with small relational-table examples.', category: 'Discussion', author: tanvir._id, comments: [{ user: student2._id, content: 'A sample table with matching and non-matching rows made the difference clear.' }] },
    { title: 'React state and reusable component guidance', description: 'Faculty discussion covering component responsibilities, props, state and common beginner mistakes.', category: 'Question', author: nabila._id, comments: [{ user: student1._id, content: 'Could you share an example of lifting state up?' }] },
    { title: 'Classical cipher practice discussion', description: 'Students can discuss Caesar, Playfair and Hill cipher exercises and compare solution steps.', category: 'Discussion', author: farhan._id, comments: [{ user: student2._id, content: 'I am practising the Playfair matrix construction first.' }] },
    { title: 'Java interfaces and SOLID principles Q&A', description: 'Academic Q&A about interface design, polymorphism and applying SOLID principles in Java projects.', category: 'Question', author: sadia._id, comments: [{ user: student3._id, content: 'The interface segregation example was useful.' }] }
  ];
  for (const row of smartCoursePosts) {
    const exists = await ForumPost.exists({ title: row.title, author: row.author });
    if (!exists) {
      await ForumPost.create(row);
      counts.function10ForumPosts++;
    }
  }

  // Function 12: sample in-app notifications. Stable dedupe keys make this safe to rerun.
  const notificationRows = [
    [student1, ayesha, 'support', 'Faculty responded to your support request', 'Dr. Ayesha Rahman replied to your Data Structures support request.', 'support'],
    [student1, nabila, 'resource', 'New learning resource available', 'A React component workshop resource is available for Web Engineering.', 'learning-hub'],
    [student1, admin, 'announcement', 'Academic consultation hours are open', 'Faculty consultation hours are available. Review the meeting planner.', 'announcements'],
    [student1, ayesha, 'meeting', 'Meeting confirmed', 'Your Data Structures consultation has been confirmed.', 'meetings'],
    [student1, ayesha, 'assignment', 'Academic task assigned', 'A recursion practice set has been assigned to your progress tracker.', 'progress'],
    [student2, farhan, 'connection', 'Faculty connection request update', 'Your Information System Security faculty connection request has an update.', 'faculty-courses'],
    [student2, farhan, 'support', 'Support request update', 'Your cryptography support request is being reviewed.', 'support'],
    [student2, admin, 'deadline', 'Upcoming assignment deadline', 'Your cryptography comparison report is approaching its due date.', 'progress'],
    [student3, sadia, 'meeting', 'Meeting request received', 'Your Java interfaces consultation request is awaiting faculty review.', 'meetings'],
    [student3, sadia, 'assignment', 'Progress task updated', 'Your Java interface mini assignment is available in Academic Progress.', 'progress'],
    [ayesha, student1, 'support', 'New student support request', 'Fatin Noor Hoque submitted a Data Structures support request.', 'support'],
    [tanvir, student2, 'support', 'Student requested academic support', 'A Database Systems support item is available for review.', 'support'],
    [nabila, admin, 'system', 'Demo resource activity', 'A sample Web Engineering resource is available in the Faculty Resource Hub.', 'learning-hub'],
    [farhan, student2, 'meeting', 'Meeting request received', 'A student requested a consultation about classical cryptography.', 'meetings'],
    [sadia, student3, 'assignment', 'Student progress updated', 'A student has updated progress on the Java interface assignment.', 'progress'],
    [admin, null, 'system', 'Demo data is ready', 'The supplemental MeetMyFaculty demo records have been checked and added.', 'dashboard']
  ];
  for (let i = 0; i < notificationRows.length; i++) {
    const [recipient, actor, category, title, message, link] = notificationRows[i];
    const dedupeKey = `mmc-demo-supplement-v1:${recipient.email}:${i + 1}`;
    const result = await Notification.updateOne(
      { dedupeKey },
      { $setOnInsert: { recipient: recipient._id, actor: actor?._id, category, title, message, link, dedupeKey, readAt: null, sentAt: new Date() } },
      { upsert: true }
    );
    if (result.upsertedCount) counts.notifications++;
  }

  console.log('\nSupplemental demo data complete (additive; no existing records deleted).');
  console.table(counts);
  console.log('Created only missing sample rows. Re-running this script will not duplicate them.');
};

try {
  await run();
} catch (error) {
  console.error('Supplemental demo-data import failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
}
