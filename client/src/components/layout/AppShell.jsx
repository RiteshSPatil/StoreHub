import { Outlet } from 'react-router-dom';
import TopBar from './TopBar';

// Layout component wrapper
export default function AppShell() {
  return (
    <div className="app-shell" id="app-shell">
      <TopBar />
      <main className="main-content" id="main-content">
        <Outlet />
      </main>
    </div>
  );
}
