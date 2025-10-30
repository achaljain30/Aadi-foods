import React, { useState, createContext, useContext, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { User, Role } from './types';
import { api } from './data';
import { Header } from './components/Header';
import { Login } from './components/Login';
import { CustomerView } from './components/CustomerView';
import { StaffView } from './components/StaffView';
import { AdminView } from './components/AdminView';

// Auth Context
export interface AuthContextType {
  user: User | null;
  login: (credentials: { email: string; pass: string }) => Promise<void>;
  register: (data: { name: string, email: string, pass: string }) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType>(null!);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (credentials: { email: string, pass: string }) => {
    setIsLoading(true);
    try {
      const userData = await api.login(credentials);
      setUser(userData);
    } catch (error) {
      console.error('Login failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };
  
  const register = async (data: { name: string, email: string, pass: string }) => {
    setIsLoading(true);
    try {
      const userData = await api.registerCustomer(data);
      setUser(userData);
    } catch (error) {
      console.error('Registration failed', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    // Clear any stored redirect paths on logout
    sessionStorage.removeItem('preLoginPath');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactElement; allowedRoles: Role[] }> = ({ children, allowedRoles }) => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  if (!user) {
    // Use robust sessionStorage to store the intended destination.
    // This survives page reloads.
    sessionStorage.setItem('preLoginPath', location.pathname);
    return <Navigate to="/" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard or home
     switch (user.role) {
      case Role.Admin:
        return <Navigate to="/admin" replace />;
      case Role.Staff:
        return <Navigate to="/staff" replace />;
      case Role.Customer:
        return <Navigate to="/menu/table-1-slug" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

// Main App Layout and Routing
const AppContent: React.FC = () => {
    const { user, login, register, logout: authLogout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    
    const handleLogout = () => {
        authLogout();
        navigate('/');
    };
    
    // This effect handles all post-login navigation logic.
    useEffect(() => {
        if (user) {
            // Check for a path stored before login (e.g., from a QR scan).
            const preLoginPath = sessionStorage.getItem('preLoginPath');
            if (preLoginPath) {
                sessionStorage.removeItem('preLoginPath');
                navigate(preLoginPath, { replace: true });
                return;
            }

            // If at the root path after login with no stored path, redirect to default dashboard.
            if (location.pathname === '/') {
                switch (user.role) {
                    case Role.Admin:
                        navigate("/admin", { replace: true });
                        break;
                    case Role.Staff:
                        navigate("/staff", { replace: true });
                        break;
                    case Role.Customer:
                        navigate("/menu/table-1-slug", { replace: true });
                        break;
                    default:
                        // Log out if role is unknown
                        authLogout();
                        navigate("/", { replace: true });
                }
            }
        }
    }, [user, location.pathname, navigate, authLogout]);


    if (!user) {
        return <Login onLogin={login} onRegister={register} />;
    }

    return (
        <div className="flex flex-col h-screen">
            <Header user={user} onLogout={handleLogout} />
            <main className="flex-1 overflow-y-auto">
                <Routes>
                    <Route path="/menu/:tableSlug" element={
                        <ProtectedRoute allowedRoles={[Role.Customer, Role.Admin]}>
                            <CustomerView />
                        </ProtectedRoute>
                    } />
                    <Route path="/staff" element={
                        <ProtectedRoute allowedRoles={[Role.Staff]}>
                            <StaffView />
                        </ProtectedRoute>
                    } />
                    <Route path="/admin" element={
                        <ProtectedRoute allowedRoles={[Role.Admin]}>
                            <AdminView />
                        </ProtectedRoute>
                    } />
                    {/* A catch-all route to handle initial render and redirects */}
                    <Route path="*" element={null} />
                </Routes>
            </main>
        </div>
    );
};


function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </HashRouter>
  );
}

export default App;