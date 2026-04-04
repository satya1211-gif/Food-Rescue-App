import React, { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Leaf, User, LogOut } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userName = localStorage.getItem('userName');

  const handleLogout = () => {
    localStorage.removeItem('userName');
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-50 h-[80px]">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="bg-emerald-100 p-2 rounded-xl group-hover:bg-emerald-200 transition-colors">
              <Leaf className="h-6 w-6 text-emerald-600" />
            </div>
            <span className="font-extrabold text-2xl text-slate-900 tracking-tight">Food Rescue</span>
          </Link>
          <div className="flex items-center gap-6">
             <Link to="/donate" className={`text-sm font-medium transition-colors ${location.pathname === '/donate' ? 'text-emerald-600 font-bold' : 'text-slate-600 hover:text-emerald-600'}`}>Donate</Link>
             <Link to="/find-food" className={`text-sm font-medium transition-colors ${location.pathname === '/find-food' ? 'text-emerald-600 font-bold' : 'text-slate-600 hover:text-emerald-600'}`}>Find Food</Link>
             <div className="h-6 w-px bg-slate-200"></div>
             
             {userName ? (
               <div className="flex items-center gap-4">
                 <span className="text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 shadow-inner">Hi, {userName}</span>
                 <button onClick={handleLogout} className="flex items-center text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                    <LogOut className="w-4 h-4 mr-1" /> Logout
                 </button>
               </div>
             ) : (
               <Link to="/login" className="flex items-center text-sm font-bold text-emerald-700 hover:text-emerald-800 transition-colors bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-full border border-emerald-100">
                  <User className="w-4 h-4 mr-2" /> Sign In
               </Link>
             )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
