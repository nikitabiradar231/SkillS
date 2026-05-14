import React, { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Layers, Bell, Users, User, LogOut, Calendar, MessageSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const NavItem = ({ to, icon: Icon, label }) => {
    const isActive = location.pathname.startsWith(to) || (to === '/dashboard' && location.pathname === '/');
    return (
      <Link to={to} className={`flex flex-col items-center gap-1 p-2 transition-all border-b-2 ${isActive ? 'text-primary-400 border-primary-400' : 'text-gray-400 border-transparent hover:text-primary-400'}`}>
        <Icon className="w-5 h-5" />
        <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
      </Link>
    );
  };

  if (!user) return null;

  return (
    <nav className="bg-darkCard/80 backdrop-blur-md border-b border-slate-700/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-2">
            <Layers className="h-8 w-8 text-primary-500" />
            <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
              SkillSwap
            </Link>
          </div>
          <div className="flex space-x-4 items-center">
            {user ? (
              <>
                <NavItem to="/dashboard" icon={Users} label="Home" />
                <NavItem to="/notifications" icon={Bell} label="Notification" />
                <NavItem to="/sessions" icon={Calendar} label="Sessions" />
                <NavItem to="/chat" icon={MessageSquare} label="Chat" />
                <NavItem to="/profile" icon={User} label="Profile" />
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-300 hover:text-white transition-colors">Login</Link>
                <Link to="/register" className="btn-primary text-sm">Sign Up</Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
