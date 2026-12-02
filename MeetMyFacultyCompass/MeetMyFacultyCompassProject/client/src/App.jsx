import { Spinner, useAuth } from './components/PageDependencies.js';
import AppShell from './components/AppShell.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><Spinner/></div>;
  return user ? <AppShell/> : <LoginPage/>;
}
