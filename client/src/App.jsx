import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CvList from './pages/CvList';
import CvEditor from './pages/CvEditor';
import AtsView from './pages/AtsView';
import CvAnalysis from './pages/CvAnalysis';
import Postes from './pages/Postes';
import PosteNew from './pages/PosteNew';
import PosteDetail from './pages/PosteDetail';
import Account from './pages/Account';
import Admin from './pages/admin/Admin';

function Protected({ children, admin = false }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, ready } = useAuth();
  if (!ready) return null;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="cvs" element={<CvList />} />
        <Route path="cvs/:id" element={<CvEditor />} />
        <Route path="cvs/:id/ats" element={<AtsView />} />
        <Route path="cvs/:id/analyse" element={<CvAnalysis />} />
        <Route path="postes" element={<Postes />} />
        <Route path="postes/new" element={<PosteNew />} />
        <Route path="postes/:id" element={<PosteDetail />} />
        <Route path="account" element={<Account />} />
        <Route path="admin/*" element={<Protected admin><Admin /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
