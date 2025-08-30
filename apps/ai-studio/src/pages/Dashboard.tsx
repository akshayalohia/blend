import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import StartScreen from '../components/StartScreen';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleFileSelect = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    // Normalize to data URL for reliability across navigation
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      try { sessionStorage.setItem('editImage', dataUrl); } catch {}
      try { sessionStorage.setItem('editImageName', file.name || 'Uploaded Image'); } catch {}
      navigate('/edit');
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen text-gray-100 flex flex-col">
      <Header />
      <main className="flex-grow w-full max-w-[1200px] mx-auto p-8 flex items-center justify-center">
        <div style={{position:'absolute', top: 8, left: 8, fontSize: 12, opacity: 0.8}}>AI Studio Dashboard</div>
        <StartScreen onFileSelect={(files) => handleFileSelect(files)} />
      </main>
    </div>
  );
};

export default Dashboard;


