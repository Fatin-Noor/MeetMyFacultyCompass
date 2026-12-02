// Full Demo Mode: browser-local mock API. No server or MongoDB is required.
const DEMO_KEY = 'mmc_demo_store_v2';
const id = () => `demo-${Math.random().toString(36).slice(2, 10)}`;
const now = () => new Date().toISOString();
const students = [
  ['Fatin Noor Hoque','241-35-288','fatin.noor@example.edu',['Software Engineering','Database Systems','Data Structures'],['Algorithms','Database Systems']],
  ['Deluwar Hosen Makib','241-35-225','deluwar.makib@example.edu',['Software Engineering','Computer Networks','Data Structures'],['Computer Networks','Algorithms']],
  ['Redoan Hasan Rafin','241-35-200','redoan.rafin@example.edu',['Software Engineering','Database Systems','Web Engineering'],['Database Systems','Software Testing']],
  ['Azim Hossain','241-35-417','azim.hossain@example.edu',['Data Structures','Artificial Intelligence','Software Engineering'],['Algorithms','AI']],
  ['Shihab Hosen','241-35-235','shihab.hosen@example.edu',['Database Systems','Web Engineering','Computer Networks'],['SQL','Networking']],
  ['MD Sadman Shaid','241-35-102','sadman.shaid@example.edu',['Software Engineering','Data Structures','Operating Systems'],['Operating Systems','Algorithms']],
  ['MD Nimul Hoque','241-35-238','nimul.hoque@example.edu',['Database Systems','Software Engineering','Web Engineering'],['Database Design','React']]
];
const facultySeed = [
  ['Sadia Sultana Dia','sadia.dia@example.edu',['Software Engineering','Project Management','Requirements Engineering'],['Software Engineering','Software Project Lab']],
  ['Arif Faisal','arif.faisal@example.edu',['Data Structures','Algorithms','C++ Programming'],['Data Structures','Algorithm Design']],
  ['Dr Kamrul Islam Shahin','kamrul.shahin@example.edu',['Database Systems','SQL','Data Modeling'],['Database Systems','Database Lab']],
  ['Maria Afrin Bindu','maria.bindu@example.edu',['Web Engineering','UI/UX','Frontend Development'],['Web Engineering','Human Computer Interaction']],
  ['Sohel Arman','sohel.arman@example.edu',['Computer Networks','Operating Systems','Cybersecurity'],['Computer Networks','Operating Systems']]
];
const people = [
  ...students.map(([name,studentId,email,courses,weakSubjects],i)=>({id:`student-${i+1}`,_id:`student-${i+1}`,name,email,role:'student',password:'Compass@123',department:'Software Engineering',semester:'7th semester',studentId,courses,weakSubjects,goals:['Improve academic performance','Complete course projects on time'],supportPreference:i%2?'Online':'Any',expertise:[],coursesTaught:[],supportTopics:[],availability:[]})),
  ...Array.from({length:43},(_,i)=>({id:`student-${i+8}`,_id:`student-${i+8}`,name:`Demo Student ${String(i+8).padStart(2,'0')}`,email:`demo.student${String(i+8).padStart(2,'0')}@example.edu`,role:'student',password:'Compass@123',department:'Software Engineering',semester:'7th semester',studentId:`DEMO-2026-${String(i+8).padStart(3,'0')}`,courses:['Software Engineering','Data Structures'],weakSubjects:['Algorithms'],goals:['Complete academic tasks'],supportPreference:'Any',expertise:[],coursesTaught:[],supportTopics:[],availability:[]})),
  ...facultySeed.map(([name,email,expertise,coursesTaught],i)=>({id:`faculty-${i+1}`,_id:`faculty-${i+1}`,name,email,role:'faculty',password:'Compass@123',department:'Software Engineering',semester:'Faculty',courses:[],weakSubjects:[],goals:[],supportPreference:'Any',expertise,coursesTaught,supportTopics:expertise,availability:['Sunday 14:00-16:00','Tuesday 11:00-13:00']})),
  {id:'admin-demo',_id:'admin-demo',name:'Compass Administrator',email:'admin@demo.edu',password:'Compass@123',role:'admin',department:'Academic Affairs',semester:'Administrator',courses:[],weakSubjects:[],goals:[],supportPreference:'Any',expertise:[],coursesTaught:[],supportTopics:[],availability:[]}
];
function initialStore() {
  const stamp = now();
  const faculty = people.filter(p=>p.role==='faculty');
  const studentUsers = people.filter(p=>p.role==='student');
  const resources = [
    { _id:'res-1',title:'Data Structures – Week 5 Slides',course:'Data Structures',semester:'7th semester',type:'Slides',url:'https://example.edu/resources/data-structures-week5',description:'Trees, recursion and linked lists.',ownerId:faculty[1].id,owner:faculty[1],createdAt:stamp },
    { _id:'res-2',title:'Database Systems SQL Practice',course:'Database Systems',semester:'7th semester',type:'Practice',url:'https://example.edu/resources/sql-practice',description:'Joins, grouping and nested queries.',ownerId:faculty[2].id,owner:faculty[2],createdAt:stamp },
    { _id:'res-3',title:'Software Project Planning Guide',course:'Software Engineering',semester:'7th semester',type:'Guide',url:'https://example.edu/resources/project-guide',description:'Milestones, risks and project documentation.',ownerId:faculty[0].id,owner:faculty[0],createdAt:stamp },
    { _id:'res-4',title:'Frontend Accessibility Checklist',course:'Web Engineering',semester:'7th semester',type:'Checklist',url:'https://example.edu/resources/accessibility',description:'Practical UI accessibility checks.',ownerId:faculty[3].id,owner:faculty[3],createdAt:stamp },
    { _id:'res-5',title:'Computer Networks Revision Notes',course:'Computer Networks',semester:'7th semester',type:'Notes',url:'https://example.edu/resources/networks',description:'OSI model, TCP/IP and subnetting.',ownerId:faculty[4].id,owner:faculty[4],createdAt:stamp }
  ];
  const forum = [
    {_id:'post-1',title:'Recursion practice session this week',content:'Please review the recursion examples before Thursday. Bring one problem you found difficult.',course:'Data Structures',category:'Announcement',author:faculty[1],comments:[{_id:'c-1',content:'Thank you, sir. I will bring the linked-list exercise.',author:studentUsers[0],createdAt:stamp}],createdAt:stamp},
    {_id:'post-2',title:'Help with SQL joins',content:'Can someone explain the difference between LEFT JOIN and INNER JOIN with a simple example?',course:'Database Systems',category:'Question',author:studentUsers[2],comments:[{_id:'c-2',content:'INNER JOIN returns matching rows; LEFT JOIN keeps all rows from the left table.',author:faculty[2],createdAt:stamp}],createdAt:stamp},
    {_id:'post-3',title:'Project milestone submission reminder',content:'The requirements and design milestone should include use cases, wireframes and a short risk list. Please submit through the course portal.',course:'Software Engineering',category:'Announcement',author:faculty[0],comments:[],createdAt:stamp},
    {_id:'post-4',title:'Tips for preparing for the networking quiz',content:'Which subnetting topics should we prioritize for the upcoming quiz?',course:'Computer Networks',category:'Discussion',author:studentUsers[4],comments:[{_id:'c-3',content:'Practice CIDR notation and subnet masks first.',author:faculty[4],createdAt:stamp}],createdAt:stamp}
  ];
  const connections = [
    {_id:'conn-1',studentId:studentUsers[0].id,facultyId:faculty[1].id,student:studentUsers[0],faculty:faculty[1],status:'Approved',createdAt:stamp},
    {_id:'conn-2',studentId:studentUsers[2].id,facultyId:faculty[2].id,student:studentUsers[2],faculty:faculty[2],status:'Pending',createdAt:stamp},
    {_id:'conn-3',studentId:studentUsers[4].id,facultyId:faculty[4].id,student:studentUsers[4],faculty:faculty[4],status:'Approved',createdAt:stamp}
  ];
  const tasks = studentUsers.flatMap((student,i)=>[
    {_id:`task-${i+1}-a`,title:'Course assignment milestone',description:'Complete the assigned course exercise and upload your work.',deadline:'2026-12-05',progress:[80,45,65,100,30,55,90][i],status:['In Progress','In Progress','In Progress','Completed','In Progress','In Progress','In Progress'][i],note:'Updated demo progress.',studentId:student.id,facultyId:faculty[0].id,createdAt:stamp,history:[{progress:[80,45,65,100,30,55,90][i],note:'Seeded demo progress',at:stamp}]},
    {_id:`task-${i+1}-b`,title:'Weekly practice and reflection',description:'Solve practice questions and write a short reflection.',deadline:'2026-12-12',progress:[35,20,50,100,0,40,70][i],status:[ 'In Progress','In Progress','In Progress','Completed','Pending','In Progress','In Progress'][i],note:'',studentId:student.id,facultyId:faculty[0].id,createdAt:stamp,history:[]}
  ]);
  const sampleConcern = {_id:'concern-1',course:'Data Structures',category:'Concept difficulty',urgency:'High',description:'I need more practice with recursion and linked lists before the next quiz.',student:studentUsers[0],status:'Matched',type:'support',detectedTopics:['recursion','linked lists'],confirmedTopics:['recursion','linked lists'],createdAt:stamp};
  const sampleCase = {_id:'case-1',caseCode:'MMC-0001',student:studentUsers[0],faculty:faculty[1],concern:sampleConcern,course:'Data Structures',topic:'recursion, linked lists',status:'In Progress',events:[{action:'Case created',detail:'Academic support request assigned.',createdAt:stamp}],tasks:[],privateNotes:[],resources:[],sessionSummary:{},createdAt:stamp,updatedAt:stamp};
  const meetings = [{_id:'meeting-1',student:studentUsers[0],faculty:faculty[1],supportCase:sampleCase,caseId:sampleCase._id,startsAt:'2026-12-02T10:30:00',meetingType:'Online',locationOrLink:'https://meet.example.edu/compass-demo',status:'Confirmed'}];
  const concerns = [sampleConcern];
  const cases = [sampleCase];
  return { users:people, concerns, cases, meetings, feedback:[], resources, forum, connections, tasks };
}
function store() { try { let saved=JSON.parse(localStorage.getItem(DEMO_KEY)); if (!saved) { saved=initialStore(); localStorage.setItem(DEMO_KEY, JSON.stringify(saved)); } for(const k of ['resources','forum','connections','tasks','concerns','cases','meetings','feedback']) saved[k] ||= []; return saved; } catch { return initialStore(); } }
function save(s) { localStorage.setItem(DEMO_KEY, JSON.stringify(s)); }
function currentUser(s) { const email = localStorage.getItem('mmc_demo_email'); return s.users.find(u => u.email === email) || people[0]; }
function safe(u) { const { password, ...rest } = u; return rest; }
function bodyOf(config) { try { return typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {}); } catch { return {}; } }
function response(config, data, status = 200) { return Promise.resolve({ data, status, statusText: 'OK', headers: {}, config, request: {} }); }
function fail(config, message, status = 400) { const e = new Error(message); e.response = { status, data: { message } }; e.config = config; throw e; }

async function demoAdapter(config) {
  const s = store(); const user = currentUser(s); const method = (config.method || 'get').toLowerCase();
  const path = (config.url || '').replace(/^https?:\/\/[^/]+\/api/, '').replace(/^\/api/, '').split('?')[0] || '/';
  const b = bodyOf(config); const isStudent = user.role === 'student';
  // Declare the shared match variable before any route assigns to it.
  // A later `let m` declaration otherwise puts earlier assignments in the TDZ.
  let m;
  const own = arr => arr.filter(x => isStudent ? x.student?._id === user.id || x.student === user.id : user.role === 'faculty' ? x.faculty?._id === user.id || x.faculty === user.id : true);
  const faculty = s.users.filter(x => x.role === 'faculty').map(safe);
  const makeCase = (concern, f) => ({ _id: id(), caseCode: `MMC-${String(s.cases.length + 1).padStart(4, '0')}`, student: safe(user), faculty: safe(f), concern, course: concern.course, topic: (concern.confirmedTopics || []).join(', '), status: 'Submitted', events: [{ action: 'Case created', detail: `Support request sent to ${f.name}.`, createdAt: now() }], tasks: [], privateNotes: [], resources: [], sessionSummary: {}, createdAt: now(), updatedAt: now() });

  if (path === '/health') return response(config, { status: 'ok', service: 'MeetMyFaculty Compass Demo API' });
  if(path==='/resources'&&method==='get') return response(config,{resources:s.resources.filter(r=>user.role==='faculty'?r.ownerId===user.id:true)});
  if(path==='/resources'&&method==='post'){if(user.role!=='faculty')return fail(config,'Faculty only.',403);const r={_id:id(),...b,ownerId:user.id,owner:safe(user),createdAt:now()};s.resources.push(r);save(s);return response(config,{resource:r},201)}
  if(path==='/forum'&&method==='get')return response(config,{posts:s.forum.slice().reverse()});
  if(path==='/forum'&&method==='post'){const post={_id:id(),...b,author:safe(user),comments:[],createdAt:now()};s.forum.push(post);save(s);return response(config,{post},201)}
  m=path.match(/^\/forum\/([^/]+)\/comments$/);if(m&&method==='post'){const post=s.forum.find(p=>p._id===m[1]);if(!post)return fail(config,'Post not found.',404);post.comments.push({_id:id(),content:b.content,author:safe(user),createdAt:now()});save(s);return response(config,{post})}
  if(path==='/network/faculty'&&method==='get')return response(config,{faculty});
  if(path==='/network/requests'&&method==='get')return response(config,{requests:s.connections.filter(r=>user.role==='faculty'?r.facultyId===user.id:user.role==='student'?r.studentId===user.id:true)});
  if(path==='/network/requests'&&method==='post'){const f=s.users.find(u=>u.id===b.facultyId&&u.role==='faculty');if(!f)return fail(config,'Faculty not found.',404);if(s.connections.some(r=>r.studentId===user.id&&r.facultyId===f.id))return fail(config,'Request already exists.');const r={_id:id(),studentId:user.id,facultyId:f.id,student:safe(user),faculty:safe(f),status:'Pending',createdAt:now()};s.connections.push(r);save(s);return response(config,{request:r},201)}
  m=path.match(/^\/network\/requests\/([^/]+)$/);if(m&&method==='patch'){const r=s.connections.find(x=>x._id===m[1]&&x.facultyId===user.id);if(!r)return fail(config,'Request not found.',404);r.status=b.status;if(b.recommendedFacultyId){r.recommendedFaculty=safe(s.users.find(x=>x.id===b.recommendedFacultyId)||{});}save(s);return response(config,{request:r})}
  if(path==='/academic-tasks'&&method==='get'){const list=s.tasks.filter(t=>user.role==='faculty'?t.facultyId===user.id:user.role==='student'?t.studentId===user.id:true);return response(config,{tasks:list.map(t=>({...t,student:s.users.find(x=>x.id===t.studentId)})),students:s.users.filter(u=>u.role==='student').map(safe)})}
  if(path==='/academic-tasks'&&method==='post'){if(user.role!=='faculty')return fail(config,'Faculty only.',403);const ids=b.studentIds?.length?b.studentIds:s.users.filter(u=>u.role==='student').map(u=>u.id);const newTasks=ids.map(studentId=>({_id:id(),title:b.title,description:b.description||'',deadline:b.deadline||'',progress:0,status:'Pending',note:'',studentId,facultyId:user.id,createdAt:now(),history:[]}));s.tasks.push(...newTasks);save(s);return response(config,{tasks:newTasks},201)}
  m=path.match(/^\/academic-tasks\/([^/]+)$/);if(m&&method==='patch'){const t=s.tasks.find(x=>x._id===m[1]);if(!t)return fail(config,'Task not found.',404);if(user.role==='student'&&t.studentId!==user.id)return fail(config,'Access denied.',403);Object.assign(t,b);t.progress=Number(t.progress||0);t.status=t.progress===100?'Completed':t.progress>0?'In Progress':'Pending';t.history.push({progress:t.progress,note:t.note||'',at:now()});save(s);return response(config,{task:t})}

  if (path === '/auth/login' && method === 'post') {
    const u = s.users.find(x => x.email.toLowerCase() === String(b.email || '').toLowerCase());
    if (!u || b.password !== 'Compass@123') return fail(config, 'Use a demo account and password Compass@123.', 401);
    localStorage.setItem('mmc_demo_email', u.email); return response(config, { token: `demo-token-${u.id}`, user: safe(u) });
  }
  if (path === '/auth/register' && method === 'post') {
    if (!b.name || !b.email) return fail(config, 'Name and email are required.');
    const u = { ...people[0], ...b, id: id(), _id: id(), role: b.role || 'student' }; s.users.push(u); save(s); localStorage.setItem('mmc_demo_email', u.email); return response(config, { token: `demo-token-${u.id}`, user: safe(u) }, 201);
  }
  if (path === '/auth/me') return response(config, { user: safe(user) });
  if (path === '/dashboard') { const cs = own(s.cases); const ms = own(s.meetings); return response(config, { user: safe(user), stats: { totalCases: cs.length, openCases: cs.filter(c => !['Resolved','Declined'].includes(c.status)).length, concerns: s.concerns.filter(c => c.student?._id === user.id).length }, recentCases: cs.slice().reverse().slice(0, 5), upcomingMeetings: ms.filter(m => m.status !== 'Cancelled') }); }
  if (path === '/profile' && method === 'get') return response(config, { user: safe(user) });
  if (path === '/profile' && method === 'put') { Object.assign(user, b); save(s); return response(config, { user: safe(user), message: 'Profile updated.' }); }
  if (path === '/concerns/mine') return response(config, { concerns: s.concerns.filter(c => c.student?._id === user.id) });
  if (path === '/concerns/anonymous') return response(config, { concerns: s.concerns.filter(c => c.type === 'anonymous') });
  if (path === '/concerns' && method === 'post') { const c = { _id: id(), ...b, student: safe(user), status: 'Submitted', type: b.type || 'support', detectedTopics: (b.description || '').match(/algorithm|database|programming|math/ig) || [], confirmedTopics: b.confirmedTopics || [], createdAt: now() }; s.concerns.push(c); save(s); return response(config, { concern: c, message: 'Academic concern submitted.' }, 201); }
  m = path.match(/^\/concerns\/([^/]+)\/(convert|answer)$/);
  if (m) { const c = s.concerns.find(x => x._id === m[1]); if (!c) return fail(config, 'Concern not found.', 404); if (m[2] === 'convert') c.type = 'support'; else { c.facultyResponse = b.response; c.status = 'Matched'; } save(s); return response(config, { concern: c, message: 'Updated successfully.' }); }
  m = path.match(/^\/faculty\/recommendations\/([^/]+)$/);
  if (m) { const c = s.concerns.find(x => x._id === m[1]); return response(config, { concern: c, recommendations: faculty.map(f => ({ faculty: f, score: 90, reasons: ['Relevant subject expertise', 'Available for academic support'], activeCases: s.cases.filter(x => x.faculty?._id === f.id).length })) }); }
  if (path === '/admin/faculty') return response(config, { faculty });
  if (path === '/cases' && method === 'get') return response(config, { cases: own(s.cases) });
  m = path.match(/^\/cases\/([^/]+)$/);
  if (m && method === 'get') { const c = s.cases.find(x => x._id === m[1]); return c ? response(config, { supportCase: c }) : fail(config, 'Case not found.', 404); }
  if (path === '/cases' && method === 'post') { const c = s.concerns.find(x => x._id === b.concernId); const f = s.users.find(x => x.id === b.facultyId) || s.users.find(x => x.role === 'faculty'); if (!c || !f) return fail(config, 'Could not create support case.'); const sc = makeCase(c, f); s.cases.push(sc); c.status = 'Matched'; save(s); return response(config, { supportCase: sc, message: `Support case ${sc.caseCode} created.` }, 201); }
  m = path.match(/^\/cases\/([^/]+)(?:\/(.*))?$/);
  if (m && method !== 'get') { const c = s.cases.find(x => x._id === m[1]); if (!c) return fail(config, 'Case not found.', 404); const action = m[2] || ''; if (action === 'status') c.status = b.status; else if (action === 'tasks') c.tasks.push({ _id: id(), ...b, status: 'Pending', caseCode: c.caseCode }); else if (action.startsWith('tasks/')) { const t = c.tasks.find(x => x._id === action.split('/')[1]); if (t) t.status = b.status; } else if (action === 'summary') c.sessionSummary = { text: b.text, approved: true, approvedAt: now() }; else if (action === 'notes') c.privateNotes.push({ text: b.text, createdAt: now() }); else if (action === 'resources') c.resources.push(b); else if (action === 'escalate') c.escalatedAt = now(); else if (action === 'reassign') { const f = s.users.find(x => x.id === b.facultyId); if (f) c.faculty = safe(f); } c.updatedAt = now(); save(s); return response(config, { supportCase: c, message: 'Demo data updated successfully.' }); }
  if (path === '/progress') { const cs = own(s.cases); const tasks = cs.flatMap(c => (c.tasks || []).map(t => ({ ...t, caseCode: c.caseCode }))); const completedTasks = tasks.filter(t => t.status === 'Completed').length; return response(config, { summary: { openCases: cs.filter(c => !['Resolved','Declined'].includes(c.status)).length, completedTasks, totalTasks: tasks.length, overdueTasks: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Completed').length }, tasks, repeatedTopics: [], alerts: [] }); }
  if (path === '/meetings' && method === 'get') return response(config, { meetings: own(s.meetings) });
  if (path === '/meetings' && method === 'post') { const c = s.cases.find(x => x._id === b.caseId); const f = c?.faculty || safe(s.users.find(x => x.role === 'faculty')); const meeting = { _id: id(), ...b, student: safe(user), faculty: f, supportCase: c, status: 'Requested' }; s.meetings.push(meeting); save(s); return response(config, { meeting, message: 'Meeting request created.' }, 201); }
  m = path.match(/^\/meetings\/([^/]+)\/status$/); if (m) { const meeting = s.meetings.find(x => x._id === m[1]); if (meeting) meeting.status = b.status; save(s); return response(config, { meeting, message: 'Meeting updated.' }); }
  if (path === '/feedback' && method === 'get') return response(config, { feedback: s.feedback, averageRating: s.feedback.length ? s.feedback.reduce((a,x)=>a+Number(x.rating||0),0)/s.feedback.length : 0 });
  if (path === '/feedback' && method === 'post') { s.feedback.push({ _id: id(), ...b, student: safe(user), createdAt: now() }); save(s); return response(config, { message: 'Feedback submitted.' }, 201); }
  return fail(config, `Demo Mode: endpoint ${method.toUpperCase()} ${path} is not implemented.`, 404);
}

export default demoAdapter;
