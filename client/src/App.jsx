import React, { useContext } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import { AuthContext } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
const App = () => {
  const { authUser } = useContext(AuthContext); // ✅ fixed useContext import

  return (
    <div className="bg-[url('/src/assets/bgImage.svg')] bg-contain min-h-screen">
      <Routes>
        <Route path="/" element={authUser ? <HomePage /> : <Navigate to="/login" />} />
        <Route path="/login" element={!authUser ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/profile" element={authUser ? <ProfilePage /> : <Navigate to="/login" />} />

        {/* Optional fallback route */}
        <Route path="*" element={<Navigate to={authUser ? "/" : "/login"} />} />
      </Routes>
    </div>
  );
};

export default App;