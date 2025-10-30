import React from 'react';
import { User, Role } from '../types';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

const roleColors: Record<Role, string> = {
  [Role.Admin]: 'bg-rose-500',
  [Role.Staff]: 'bg-sky-500',
  [Role.Customer]: 'bg-emerald-500',
};

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  return (
    <header className="bg-white dark:bg-slate-800 shadow-md sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
              Aadi <span className="text-teal-500">Foods</span>
            </h1>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <>
                <div className="flex items-center space-x-2">
                  <span className="text-slate-600 dark:text-slate-300 hidden sm:inline">{user.name}</span>
                  <span
                    className={`px-2 py-1 text-xs font-semibold text-white rounded-full ${roleColors[user.role]}`}
                  >
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={onLogout}
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 border border-transparent rounded-md hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};