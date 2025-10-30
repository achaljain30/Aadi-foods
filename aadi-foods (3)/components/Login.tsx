import React, { useState, useEffect } from 'react';
import { Role } from '../types';

interface LoginProps {
  onLogin: (credentials: { email: string; pass: string }) => Promise<void>;
  onRegister: (data: { name: string; email: string; pass: string }) => Promise<void>;
}

type AuthMode = 'login' | 'register';
type View = 'role-select' | 'form';

export const Login: React.FC<LoginProps> = ({ onLogin, onRegister }) => {
  const [view, setView] = useState<View>('role-select');
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const roleConfig = {
      [Role.Admin]: { title: 'Admin', color: 'rose', credentials: { email: 'admin@123.com', pass: 'admin123'} },
      [Role.Staff]: { title: 'Staff', color: 'sky', credentials: { email: 'staff@example.com', pass: 'staff123'} },
      [Role.Customer]: { title: 'Customer', color: 'emerald', credentials: { email: 'priya@example.com', pass: 'password123'} },
  };
  
  // This effect checks if the user was redirected from a QR code scan.
  // If so, it automatically selects the customer role for a seamless experience.
  useEffect(() => {
    const preLoginPath = sessionStorage.getItem('preLoginPath');
    if (preLoginPath && preLoginPath.startsWith('/menu/')) {
        handleRoleSelect(Role.Customer, true);
    }
  }, []);

  const handleRoleSelect = (role: Role, skipCredentialClear: boolean = false) => {
    setSelectedRole(role);
    setView('form');
    setAuthMode('login');
    setError('');
    
    if (!skipCredentialClear) {
        setName('');
        setEmail('');
        setPassword('');
    }
  };

  const handleBack = () => {
    setView('role-select');
    setSelectedRole(null);
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      if (authMode === 'login') {
        await onLogin({ email, pass: password });
      } else {
        await onRegister({ name, email, pass: password });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred.');
    } finally {
      setIsLoading(false);
    }
  };
  

  if (view === 'form' && selectedRole) {
    const config = roleConfig[selectedRole];
    return (
       <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
        <div className="max-w-md w-full bg-white dark:bg-slate-800 shadow-xl rounded-lg p-8 space-y-6">
          <div>
            <h2 className={`text-center text-3xl font-extrabold text-${config.color}-600 dark:text-${config.color}-400`}>
              {config.title} {authMode === 'login' ? 'Login' : 'Sign Up'}
            </h2>
          </div>
          <form className="space-y-6" onSubmit={handleSubmit}>
            {authMode === 'register' && (
              <div>
                <label htmlFor="name" className="sr-only">Name</label>
                <input id="name" name="name" type="text" required value={name} onChange={(e) => setName(e.target.value)}
                  className="appearance-none rounded-md relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                  placeholder="Full Name" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                placeholder="Email address" />
            </div>
            <div>
              <label htmlFor="password-input" className="sr-only">Password</label>
              <input id="password-input" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)}
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm dark:bg-slate-700 dark:border-slate-600 dark:placeholder-slate-400 dark:text-white"
                placeholder="Password" />
            </div>
            
            <p className="text-xs text-center text-slate-500">
                Demo hint: {config.credentials.email} / {config.credentials.pass}
            </p>

            {error && <p className="text-sm text-rose-500 text-center">{error}</p>}
            <div>
              <button type="submit" disabled={isLoading}
                className={`group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-${config.color}-600 hover:bg-${config.color}-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-${config.color}-500 disabled:opacity-50`}>
                {isLoading ? 'Processing...' : (authMode === 'login' ? 'Login' : 'Create Account')}
              </button>
            </div>
            <div className="text-center text-sm">
                {selectedRole === Role.Customer && authMode === 'login' && (
                     <button type="button" onClick={() => setAuthMode('register')} className="font-medium text-teal-600 hover:text-teal-500">
                        Don't have an account? Sign up
                    </button>
                )}
                 {selectedRole === Role.Customer && authMode === 'register' && (
                     <button type="button" onClick={() => setAuthMode('login')} className="font-medium text-teal-600 hover:text-teal-500">
                        Already have an account? Login
                    </button>
                )}
            </div>
             <button type="button" onClick={handleBack} className="w-full text-sm text-center text-slate-500 dark:text-slate-400 hover:text-teal-500">
                Back to role selection
              </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-800 shadow-xl rounded-lg p-8 space-y-8">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Welcome to Aadi Foods
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
            Please select your role to login
          </p>
        </div>
        <div className="space-y-4">
          <button onClick={() => handleRoleSelect(Role.Admin)}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500">
            Admin Portal
          </button>
          <button onClick={() => handleRoleSelect(Role.Staff)}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-sky-600 hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500">
            Staff Portal
          </button>
          <button onClick={() => handleRoleSelect(Role.Customer)}
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500">
            Customer Portal
          </button>
        </div>
        <p className="text-xs text-center text-slate-500 dark:text-slate-400">
            All roles require login credentials.
        </p>
      </div>
    </div>
  );
};