import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Overview from './pages/Overview';
import AssessPage from './pages/AssessPage';
import './App.css';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Overview />} />
      <Route path="/assess" element={<AssessPage />} />
    </Routes>
  );
}
