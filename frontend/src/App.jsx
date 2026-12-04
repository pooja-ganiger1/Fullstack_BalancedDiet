import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AuthPage from './pages/AuthPage.jsx';
import DietPlan from './pages/DietPlan.jsx';
import FoodTracker from './pages/FoodTracker.jsx';
import Home from './pages/Home.jsx';
import ProfileSetup from './pages/ProfileSetup.jsx';
import WaterTracker from './pages/WaterTracker.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'));

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<ProfileSetup />} />
            <Route path="/dashboard" element={<Suspense fallback={<main className="page-shell py-12 text-sm text-[#7b877e]">Loading your dashboard…</main>}><Dashboard /></Suspense>} />
            <Route path="/diet-plan" element={<DietPlan />} />
            <Route path="/food-tracker" element={<FoodTracker />} />
            <Route path="/water-tracker" element={<WaterTracker />} />
          </Route>
          <Route path="*" element={<Home />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}
