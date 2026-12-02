import {
  LayoutDashboard,
  Compass,
  BookOpen,
  MessagesSquare,
  LifeBuoy,
  Activity,
  Star,
  Bell,
  UserRound,
  ShieldCheck
} from 'lucide-react';

export const navGroups = [
  {
    title: 'OVERVIEW',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['student', 'faculty', 'admin'] }
    ]
  },
  {
    title: 'ACADEMIC',
    items: [
      { id: 'discovery', label: 'Faculty & Courses', icon: Compass, roles: ['student', 'faculty', 'admin'] },
      { id: 'learning', label: 'Learning Hub', icon: BookOpen, roles: ['student', 'faculty', 'admin'] },
      { id: 'community', label: 'Academic Community', icon: MessagesSquare, roles: ['student', 'faculty', 'admin'] },
      { id: 'support', label: 'Academic Support', icon: LifeBuoy, roles: ['student', 'faculty', 'admin'] },
      { id: 'progress', label: 'Academic Progress', icon: Activity, roles: ['student', 'faculty', 'admin'] }
    ]
  },
  {
    title: 'PERSONAL',
    items: [
      { id: 'reviews', label: 'Reviews & Feedback', icon: Star, roles: ['student', 'faculty', 'admin'] },
      { id: 'notifications', label: 'Notifications', icon: Bell, roles: ['student', 'faculty', 'admin'] },
      { id: 'profile', label: 'My Profile', icon: UserRound, roles: ['student', 'faculty', 'admin'] }
    ]
  },
  {
    title: 'ADMINISTRATION',
    items: [
      { id: 'admin', label: 'Administration', icon: ShieldCheck, roles: ['admin'] }
    ]
  }
];

export default navGroups;
