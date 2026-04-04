import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Leaf, MailCheck, ShieldCheck, MapPin, Navigation } from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', phoneNumber: '', role: 'Donor', password: '', address: '' });
  const [userPhone, setUserPhone] = useState('');
  const [showOTP, setShowOTP] = useState(false);
  const [otp, setOtp] = useState('');
  const [coordinates, setCoordinates] = useState(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
       setIsError(true);
       setMessage('Geolocation is not supported by your browser');
       return;
    }
    
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates([longitude, latitude]); // GeoJSON Standard
        setIsLoading(false);
      },
      (error) => {
        setIsError(true);
        setMessage('Location capture blocked: ' + error.message);
        setIsLoading(false);
      }
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    const payload = { ...formData };
    if (coordinates) {
      payload.location = {
        type: 'Point',
        coordinates: coordinates
      };
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.post(`${API_URL}/auth/register`, payload);
      if(res.data.success) {
         setUserPhone(formData.phoneNumber);
         setShowOTP(true);
         setIsError(false);
         setMessage('OTP seamlessly dispatched via SMS Text! Please check your phone.');
      }
    } catch(err) {
      setIsError(true);
      setMessage(err.response?.data?.error || 'Registration failed processing.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.post(`${API_URL}/auth/verify-otp`, { phoneNumber: userPhone, otp: otp });
      if(res.data.success) {
         localStorage.setItem('userName', res.data.name || res.data.data?.name);
         localStorage.setItem('token', res.data.token || res.data.data?.token);
         navigate('/dashboard');
      }
    } catch(err) {
      setIsError(true);
      setMessage(err.response?.data?.error || 'Invalid OTP. Please try again.');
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
          {showOTP ? 'Verification Required' : 'Create a new account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          {showOTP ? 'We sent a 6-digit text message code to your mobile device.' : (
            <>
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-emerald-600 hover:text-emerald-500 transition-colors">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-slate-100">
          
          {message && (
             <div className={`mb-6 p-4 rounded-xl text-sm font-bold shadow-sm ${isError ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
               {message}
             </div>
          )}

          {!showOTP ? (
            <form className="space-y-6" onSubmit={handleRegister}>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input name="name" type="text" required value={formData.name} onChange={handleChange} className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all" placeholder="John Doe" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email address</label>
                <input name="email" type="email" required value={formData.email} onChange={handleChange} className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all" placeholder="hello@example.com" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Phone Number <span className="text-xs text-slate-400">(incl. Country Code)</span></label>
                <input name="phoneNumber" type="tel" required value={formData.phoneNumber} onChange={handleChange} className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all" placeholder="+91..." />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Select your Role</label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="relative cursor-pointer">
                    <input type="radio" name="role" value="Donor" onChange={handleChange} checked={formData.role === 'Donor'} className="peer sr-only" required />
                    <div className="p-4 rounded-xl border-2 border-slate-200 bg-white transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-50 hover:border-emerald-200 shadow-sm hover:shadow-md">
                      <p className="font-bold text-slate-800 text-center">Donor</p>
                      <p className="text-xs text-slate-500 text-center mt-1">I have food to share</p>
                    </div>
                  </label>
                  <label className="relative cursor-pointer">
                    <input type="radio" name="role" value="Receiver" onChange={handleChange} checked={formData.role === 'Receiver'} className="peer sr-only" required />
                    <div className="p-4 rounded-xl border-2 border-slate-200 bg-white transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-50 hover:border-emerald-200 shadow-sm hover:shadow-md">
                      <p className="font-bold text-slate-800 text-center">Receiver</p>
                      <p className="text-xs text-slate-500 text-center mt-1">I am looking for food</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl mt-4">
                 <label className="block text-sm font-extrabold text-slate-800 mb-2 uppercase tracking-wide">Set Local Radius Tracking Zone</label>
                 <p className="text-xs text-slate-500 mb-3">Detect your location securely to connect your proximity hooks correctly into the local 10km grid matching algorithms dynamically.</p>
                 <button type="button" onClick={handleGetCurrentLocation} className="flex items-center justify-center w-full py-2.5 bg-emerald-100 text-emerald-800 rounded-xl hover:bg-emerald-200 transition-colors text-sm font-bold border border-emerald-200 shadow-sm">
                    <Navigation className="w-4 h-4 mr-2" />
                    Detect Live Proximity Coordinates
                 </button>
                 {coordinates && (
                    <div className="text-xs mt-3 font-mono text-emerald-700 bg-emerald-50 p-2 rounded border border-emerald-100 flex items-center justify-center">
                      <MapPin className="w-4 h-4 mr-2 text-emerald-600" /> [ {coordinates[1].toFixed(4)}, {coordinates[0].toFixed(4)} ] Activated
                    </div>
                 )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Human Readable Address</label>
                <input name="address" type="text" value={formData.address} onChange={handleChange} className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all" placeholder="123 Example St" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <input name="password" type="password" required value={formData.password} onChange={handleChange} className="appearance-none block w-full px-4 py-3 border border-slate-300 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm transition-all" placeholder="••••••••" />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all duration-200 disabled:bg-emerald-400">
                  <UserPlus className="w-5 h-5 mr-2" />
                  {isLoading ? 'Creating Account...' : 'Register Profile Map'}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleVerifyOTP}>
               <div className="flex justify-center mb-4">
                 <div className="bg-emerald-100 p-4 rounded-full border-4 border-white shadow-sm shadow-emerald-200">
                   <MailCheck className="w-10 h-10 text-emerald-600" />
                 </div>
               </div>
               <div>
                <label className="block text-sm font-medium text-slate-700 text-center mb-2">Enter 6-Digit OTP Code</label>
                <input name="otp" type="text" required value={otp} onChange={(e) => setOtp(e.target.value)} className="appearance-none block w-full text-center tracking-[0.5em] text-2xl font-bold px-4 py-4 border border-slate-300 rounded-xl shadow-sm placeholder-slate-300 focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 transition-all" placeholder="000000" maxLength="6" />
              </div>
              <div className="pt-2">
                <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-[0_4px_14px_0_rgba(16,185,129,0.39)] text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all duration-200 disabled:bg-emerald-400">
                  <ShieldCheck className="w-5 h-5 mr-2" />
                  {isLoading ? 'Verifying...' : 'Verify Email Address'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
