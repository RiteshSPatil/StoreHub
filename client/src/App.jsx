import { Routes, Route, Navigate } from 'react-router-dom';
import { useSession } from './hooks/useSession';
import AppShell from './components/layout/AppShell';
import RouteShield from './components/guards/RouteShield';
import SignIn from './pages/SignIn';
import Register from './pages/Register';
import Overview from './pages/admin/Overview';
import PeopleList from './pages/admin/PeopleList';
import PersonDetail from './pages/admin/PersonDetail';
import OutletList from './pages/admin/OutletList';
import CreateEntry from './pages/admin/CreateEntry';
import BrowseStores from './pages/user/BrowseStores';
import AccountSettings from './pages/user/AccountSettings';
import MyStorePanel from './pages/owner/MyStorePanel';

function LandingRedirect() {
  const { isAuthenticated, currentUser } = useSession();
  if (!isAuthenticated) return <Navigate to="/signin" replace />;
  const dest = { ADMIN: '/admin/overview', USER: '/stores', OWNER: '/my-store' };
  return <Navigate to={dest[currentUser?.account_role] || '/signin'} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/signin" element={<SignIn />} />
      <Route path="/register" element={<Register />} />

      {/* Protected routes under AppShell layout */}
      <Route element={<AppShell />}>
        {/* Admin routes */}
        <Route element={<RouteShield allowedRoles={['ADMIN']} />}>
          <Route path="/admin/overview" element={<Overview />} />
          <Route path="/admin/stores" element={<OutletList />} />
          <Route path="/admin/people" element={<PeopleList />} />
          <Route path="/admin/people/:personId" element={<PersonDetail />} />
          <Route path="/admin/create" element={<CreateEntry />} />
        </Route>

        {/* Normal user routes */}
        <Route element={<RouteShield allowedRoles={['USER']} />}>
          <Route path="/stores" element={<BrowseStores />} />
        </Route>

        {/* Store owner routes */}
        <Route element={<RouteShield allowedRoles={['OWNER']} />}>
          <Route path="/my-store" element={<MyStorePanel />} />
        </Route>

        {/* Shared routes for all authenticated users */}
        <Route element={<RouteShield allowedRoles={['ADMIN', 'USER', 'OWNER']} />}>
          <Route path="/account" element={<AccountSettings />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<LandingRedirect />} />
    </Routes>
  );
}
