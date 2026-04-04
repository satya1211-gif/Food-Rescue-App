import React from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, MapPin } from 'lucide-react';

const Home = () => {
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-80px)] flex items-center relative overflow-hidden">
      
      {/* Decorative Blob */}
      <div className="absolute top-0 -left-1/4 w-3/4 h-3/4 bg-emerald-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
      <div className="absolute top-0 -right-1/4 w-3/4 h-3/4 bg-emerald-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative z-10">
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6">
          Rescue Food. <span className="text-emerald-600">Feed Hope.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-xl text-slate-500 mx-auto mb-10 leading-relaxed">
          Join our real-time network zeroing out food waste. Whether you have surplus to share or you're looking for available meals nearby, we connect the community instantly.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-6">
          <Link to="/donate" className="group flex items-center justify-center px-8 py-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-emerald-600 hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-500/30 hover:-translate-y-1">
            <HeartHandshake className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
            I Want to Donate
          </Link>
          <Link to="/find-food" className="group flex items-center justify-center px-8 py-4 border-2 border-slate-200 text-lg font-bold rounded-2xl text-slate-700 bg-white hover:bg-slate-50 hover:border-emerald-200 hover:text-emerald-700 transition-all shadow-sm hover:shadow-md hover:-translate-y-1">
            <MapPin className="w-6 h-6 mr-3 group-hover:scale-110 transition-transform" />
            I Need Food
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
