import Resource from '../models/Resource.js';
import ForumPost from '../models/ForumPost.js';
import { detectTopics } from '../utils/topicMatcher.js';
import { httpError } from '../utils/http.js';

export async function smartCourseHelp({ body }) {
  const query = String(body.query || '').trim();
  if (query.length < 3 || query.length > 2000) {
    throw httpError('Enter a course question between 3 and 2000 characters.');
  }
  const topics = detectTopics(query);
  const course = String(body.course || '').trim();
  // Restricted resources are excluded here so this search cannot bypass existing access controls.
  const resources = await Resource.find({ isRestricted: { $ne: true } })
    .populate('faculty', 'name department').limit(300);
  const posts = await ForumPost.find({})
    .populate('author', 'name role').sort({ createdAt: -1 }).limit(200);
  const lowerQuery = query.toLowerCase();
  const rank = (text) => {
    const haystack = String(text || '').toLowerCase();
    let score = 0;
    for (const topic of topics) if (haystack.includes(topic.toLowerCase())) score += 12;
    const words = lowerQuery.split(/[^a-z0-9+#.]+/).filter(word => word.length > 3);
    for (const word of words) if (haystack.includes(word)) score += 2;
    if (course && haystack.includes(course.toLowerCase())) score += 18;
    return score;
  };
  const resourceResults = resources.map(resource => ({
    id: resource._id, title: resource.title, description: resource.description || '',
    courseName: resource.courseName || '', courseCode: resource.courseCode || '',
    semester: resource.semester || '', resourceType: resource.resourceType || 'Learning material',
    url: resource.resourceUrl, source: 'Faculty Resource Hub',
    faculty: resource.faculty?.name || 'Faculty',
    score: rank([resource.title, resource.description, resource.courseName, resource.courseCode, resource.resourceType].join(' '))
  }));
  const forumResults = posts.map(post => ({
    id: post._id, title: post.title, description: post.description || '', courseName: course,
    resourceType: 'Forum discussion', url: '', source: 'Academic Forum',
    faculty: post.author?.name || 'Community',
    score: rank([post.title, post.description, post.category].join(' '))
  }));
  const recommendations = [...resourceResults, ...forumResults]
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 25);
  return {
    query, course, detectedTopics: topics, total: recommendations.length,
    method: 'Relevant content is ranked from the Faculty Resource Hub and Academic Forum using course and topic matches.',
    recommendations
  };
}
