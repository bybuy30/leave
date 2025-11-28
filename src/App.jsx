import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import HomePage from './pages/Home';
import UserDetailsPage from './pages/UserDetails';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/employees/:employeeId" element={<UserDetailsPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
