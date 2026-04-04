import React, { useState } from 'react';
import ReceiverMap from '../components/ReceiverMap';
import { MapPin } from 'lucide-react';

const FindFood = () => {
  const [refreshTrigger] = useState(0);

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-slate-50">
      <div className="bg-white border-b border-slate-200 py-6 px-4 sm:px-6 lg:px-8 z-10 relative">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 p-3 rounded-2xl">
              <MapPin className="w-8 h-8 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900">Available Donations</h1>
              <p className="text-sm font-medium text-slate-500 mt-1">Live tracking of active surplus food securely across your area.</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Live Status Connected</span>
          </div>
        </div>
      </div>
      
      {/* Full Map Canvas Below Title Pane */}
      <div className="flex-1 w-full bg-slate-100 relative shadow-inner isolation-auto">
        <ReceiverMap refreshTrigger={refreshTrigger} />
      </div>
    </div>
  );
};

export default FindFood;
