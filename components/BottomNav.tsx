
import React from 'react';
import { View } from '../types';
import { HomeIcon, UserIcon, ShareIcon, CalendarIcon, MicrophoneIcon } from './icons';

interface BottomNavProps {
  activeView: View;
  setView: (view: View) => void;
}

const NavItem: React.FC<{
  label: string;
  view: View;
  activeView: View;
  setView: (view: View) => void;
  children: React.ReactNode;
}> = ({ label, view, activeView, setView, children }) => {
  const isActive = activeView === view;
  const color = isActive ? 'text-blue-600' : 'text-gray-500';

  return (
    <button
      onClick={() => setView(view)}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ease-in-out ${color} hover:text-blue-500`}
    >
      {children}
      <span className="text-xs mt-1">{label}</span>
    </button>
  );
};

export const BottomNav: React.FC<BottomNavProps> = ({ activeView, setView }) => {
  return (
    <div
      className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-gray-200 shadow-t-lg z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)', height: 'calc(4rem + env(safe-area-inset-bottom))' }}
    >
      <div className="flex justify-around items-center h-full max-w-lg mx-auto">
        <NavItem label="대시보드" view="DASHBOARD" activeView={activeView} setView={setView}>
          <HomeIcon className="w-6 h-6" />
        </NavItem>
        <NavItem label="환자정보" view="PATIENT_INFO" activeView={activeView} setView={setView}>
          <UserIcon className="w-6 h-6" />
        </NavItem>
        <NavItem label="일정관리" view="SCHEDULE_MANAGER" activeView={activeView} setView={setView}>
          <CalendarIcon className="w-6 h-6" />
        </NavItem>
        <NavItem label="스마트기록" view="SMART_RECORD" activeView={activeView} setView={setView}>
          <MicrophoneIcon className="w-6 h-6" />
        </NavItem>
        <NavItem label="공유" view="SHARE" activeView={activeView} setView={setView}>
          <ShareIcon className="w-6 h-6" />
        </NavItem>
      </div>
    </div>
  );
};