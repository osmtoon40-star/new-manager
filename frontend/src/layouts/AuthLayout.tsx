import React from 'react';
import { Outlet } from 'react-router-dom';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center py-6 px-3 sm:px-4 lg:px-5">
      <div className="w-full max-w-[1360px] flex justify-center items-start">
        <Outlet />
      </div>
    </div>
  );
};

export default AuthLayout;
