const TOPIC_TERMS = [
  'recursion', 'linked lists', 'linked list', 'arrays', 'pointers', 'functions', 'stack', 'queue',
  'trees', 'graphs', 'sorting', 'searching', 'dynamic programming', 'database', 'normalization',
  'sql', 'joins', 'networking', 'subnetting', 'routing', 'operating systems', 'process scheduling',
  'deadlock', 'software testing', 'test cases', 'uml', 'react', 'javascript', 'node.js', 'express',
  'mongodb', 'python', 'java', 'c++', 'programming', 'machine learning', 'linear regression', 'knn',
  'cyber security', 'cryptography', 'web security', 'project', 'assignment', 'quiz', 'presentation'
];

export function detectTopics(text = '') {
  const lower = text.toLowerCase();
  const found = TOPIC_TERMS.filter(term => lower.includes(term));
  return [...new Set(found.map(t => t.replace(/\b\w/g, c => c.toUpperCase())))].slice(0, 12);
}

function includesAny(list = [], topics = []) {
  const haystack = list.join(' ').toLowerCase();
  return topics.filter(topic => haystack.includes(topic.toLowerCase())).length;
}

export function calculateMatch(faculty, concern) {
  const topics = concern.confirmedTopics?.length ? concern.confirmedTopics : concern.detectedTopics || [];
  const expertiseList = [...(faculty.expertise || []), ...(faculty.supportTopics || [])];
  const topicHits = includesAny(expertiseList, topics);
  const courseHits = includesAny(faculty.coursesTaught || [], [concern.course]);
  const topicScore = topics.length ? Math.min(100, (topicHits / topics.length) * 100) : 35;
  const courseScore = courseHits ? 100 : 25;
  const availabilityScore = (faculty.availability || []).length ? 85 : 50;
  const workload = Math.min(100, ((faculty._activeCases || 0) / Math.max(1, faculty.activeCaseLimit || 8)) * 100);
  const workloadBalance = 100 - workload;
  const score = Math.round(topicScore * .4 + courseScore * .25 + availabilityScore * .2 + workloadBalance * .15);
  const reasons = [];
  if (topicHits) reasons.push(`Expertise matches ${topicHits} detected topic(s)`);
  if (courseHits) reasons.push(`Teaches or supports ${concern.course}`);
  if (availabilityScore > 50) reasons.push('Has consultation availability listed');
  reasons.push(workload < 50 ? 'Has capacity for additional support' : 'Workload considered in ranking');
  return { score, reasons, breakdown: { topicExpertise: Math.round(topicScore), courseRelevance: Math.round(courseScore), availability: availabilityScore, workloadBalance: Math.round(workloadBalance) } };
}
