import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DonorForm from '../components/DonorForm';
import ReceiverMap from '../components/ReceiverMap';
import { Leaf, LogOut, LayoutDashboard } from 'lucide-react';

const Dashboard = () => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigate = useNavigate();

  const handleDonationCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleLogout = () => {
    navigate('/');
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Main Content Dashboard Layout */}
      <main className="flex-1 w-full max-w-screen-2xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
          
          {/* Left Panel: Donor Form */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-lg overflow-hidden relative">
              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-2">Have extra food?</h2>
                <p className="text-emerald-100 text-sm leading-relaxed">
                  Every meal counts. Share your surplus with the local community in real-time. Fill out the details below to instantly drop a pin on the Receiver Map.
                </p>
              </div>
              <Leaf className="absolute -bottom-6 -right-6 w-32 h-32 text-emerald-500 opacity-50" />
            </div>

            <div className="flex-1">
              <DonorForm onDonationCreated={handleDonationCreated} />
            </div>
          </div>

          {/* Right Panel: Map Integration */}
          <div className="lg:col-span-8 flex flex-col min-h-[600px] lg:h-[calc(100vh-140px)]">
            <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-200 h-full flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">Live Receiver Map</h2>
                  <p className="text-sm text-slate-500 mt-1">Locate active donations nearby your radius</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex h-3 w-3 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Live Status</span>
                </div>
              </div>
              <div className="flex-grow rounded-2xl overflow-hidden isolation-auto border border-slate-100 shadow-inner bg-slate-50">
                 <ReceiverMap refreshTrigger={refreshTrigger} />
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Dashboard;
