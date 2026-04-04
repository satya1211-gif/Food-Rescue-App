import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Leaf } from 'lucide-react';
import axios from 'axios';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '', role: 'Donor' });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.post(`${API_URL}/auth/login`, { email: formData.email, password: formData.password });
      if(res.data.success) {
         localStorage.setItem('userName', res.data.data.name);
         localStorage.setItem('token', res.data.data.token);
         navigate('/dashboard');
      }
    } catch(err) {
      setMessage(err.response?.data?.error || 'Login processing failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center text-emerald-600">
          <Leaf className="w-12 h-12" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Sign in to your account
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Or{' '}
          <Link to="/register" className="font-medium text-emerald-600 hover:text-emerald-500 transition-colors">
            register to become a verified member
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100">
          
          {message && (
             <div className={'mb-6 p-3 rounded-lg text-sm font-medium bg-red-50 text-red-700 border border-red-200'}>
               {message}
             </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sign in as</label>
              <div className="grid grid-cols-2 gap-4">
                <label className="relative cursor-pointer">
                  <input type="radio" name="role" value="Donor" checked={formData.role === 'Donor'} onChange={handleChange} className="peer sr-only" required />
                  <div className="py-2 px-4 rounded-xl border-2 border-slate-200 bg-white transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-50 hover:border-emerald-200 text-center shadow-sm">
                    <span className="font-bold text-slate-800 text-sm">Donor</span>
                  </div>
                </label>
                <label className="relative cursor-pointer">
                  <input type="radio" name="role" value="Receiver" checked={formData.role === 'Receiver'} onChange={handleChange} className="peer sr-only" required />
                  <div className="py-2 px-4 rounded-xl border-2 border-slate-200 bg-white transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-50 hover:border-emerald-200 text-center shadow-sm">
                    <span className="font-bold text-slate-800 text-sm">Receiver</span>
                  </div>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all"
                placeholder="hello@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all"
                placeholder="••••••••"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 hover:shadow-[0_6px_20px_rgba(16,185,129,0.23)] hover:-translate-y-[1px] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all duration-200 disabled:bg-emerald-400"
              >
                <LogIn className="w-5 h-5 mr-2" />
                {isLoading ? 'Processing...' : 'Sign in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
