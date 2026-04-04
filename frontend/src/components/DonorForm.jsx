import React, { useState } from 'react';
import { createDonation } from '../services/api';
import { MapPin, Navigation, Map } from 'lucide-react';

const DonorForm = ({ onDonationCreated }) => {
  const [formData, setFormData] = useState({
    foodType: '',
    quantity: '',
    unit: 'packets',
    expiryTime: '',
    contactPhone: '',
    pickupType: 'current',
    address: ''
  });
  const [coordinates, setCoordinates] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage('Geolocation is not supported by your browser');
      return;
    }
    
    setIsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoordinates([longitude, latitude]);
        setIsLoading(false);
      },
      (error) => {
        setMessage('Error retrieving location: ' + error.message);
        setIsLoading(false);
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    if (formData.pickupType === 'current' && !coordinates) {
      setMessage('Please detect your current location first before submitting.');
      setIsLoading(false);
      return;
    }

    // Default coordinates if manual & none provided (e.g., standard fallback)
    const finalCoords = coordinates || [-122.4194, 37.7749];

    const payload = {
      ...formData,
      quantity: parseInt(formData.quantity, 10),
      location: {
        type: 'Point',
        coordinates: finalCoords // Fully GeoJSON compatible structure resolving backend API
      },
      donorId: '5f8d0d55b54764421b7156d1' // Hardcoded user map bypass currently
    };

    try {
      await createDonation(payload);
      setMessage('Donation successfully created!');
      setFormData({ foodType: '', quantity: '', unit: 'packets', expiryTime: '', contactPhone: '', pickupType: 'current', address: '' });
      setCoordinates(null);
      if (onDonationCreated) onDonationCreated();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to create donation payload');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-100">
      <h2 className="text-2xl font-bold text-emerald-800 mb-6">Donate Surplus Food</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Food Type</label>
          <input type="text" name="foodType" required value={formData.foodType} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans" placeholder="e.g. Fresh Produce, Baked Goods" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Quantity (Number of Packets)</label>
            <div className="flex gap-2">
              <input type="number" name="quantity" required min="1" step="1" value={formData.quantity} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans" placeholder="e.g. 5" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Time</label>
            <input type="datetime-local" name="expiryTime" required value={formData.expiryTime} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone</label>
          <input type="tel" name="contactPhone" required value={formData.contactPhone} onChange={handleChange} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 transition-all font-sans" placeholder="(555) 555-5555" />
        </div>

        {/* Location Selector Hook */}
        <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 shadow-inner mt-4">
          <label className="block text-sm font-extrabold text-slate-800 mb-3 tracking-wide uppercase">Pickup Location</label>
          <div className="flex gap-6 mb-4 mt-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="pickupType" value="current" checked={formData.pickupType === 'current'} onChange={handleChange} className="text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer" />
              <span className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 transition-colors">Current Location</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="pickupType" value="manual" checked={formData.pickupType === 'manual'} onChange={handleChange} className="text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer" />
              <span className="text-sm font-medium text-slate-700 group-hover:text-emerald-700 transition-colors">Manual Entry</span>
            </label>
          </div>

          {formData.pickupType === 'current' ? (
            <div className="space-y-3 mt-4">
              <button type="button" onClick={handleGetCurrentLocation} className="flex items-center justify-center w-full py-2.5 bg-emerald-100 text-emerald-800 rounded-xl hover:bg-emerald-200 transition-colors text-sm font-bold border border-emerald-200 shadow-sm">
                <Navigation className="w-4 h-4 mr-2" />
                Detect My Live Coordinates
              </button>
              {coordinates && (
                <div className="text-xs font-mono text-emerald-700 bg-emerald-50 p-3 rounded-lg border border-emerald-100 flex items-center justify-center shadow-sm">
                  <MapPin className="w-4 h-4 mr-2 text-emerald-600" /> Ping Received: [ {coordinates[1].toFixed(4)}, {coordinates[0].toFixed(4)} ]
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 mt-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2 tracking-wider">Human Readable Address</label>
                <input type="text" name="address" value={formData.address} onChange={handleChange} placeholder="123 Example Ave, City, State" className="w-full px-4 py-2.5 border border-slate-200 rounded-lg shadow-sm focus:ring-emerald-500 text-sm font-medium text-slate-700 transition-all font-sans" />
              </div>
              <div className="h-32 bg-slate-200 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 mt-2 hover:bg-slate-300 hover:border-slate-400 transition-colors cursor-pointer">
                 <div className="text-center text-slate-500">
                   <Map className="w-6 h-6 mx-auto text-slate-400 mb-1" />
                   <span className="text-xs font-bold text-slate-400">Map Interface Placeholder</span>
                 </div>
              </div>
            </div>
          )}
        </div>

        <button type="submit" disabled={isLoading} className="w-full mt-6 bg-emerald-600 hover:bg-emerald-700 shadow-md hover:shadow-lg text-white font-extrabold py-3.5 px-4 rounded-xl transition duration-200 flex items-center justify-center disabled:bg-emerald-400 disabled:cursor-not-allowed disabled:shadow-none translate-y-2">
          {isLoading ? 'Processing Handshake...' : 'Broadcast Mission Payload'}
        </button>
        
        {message && (
          <div className={`mt-6 p-4 rounded-xl text-sm font-bold shadow-sm ${message.includes('success') ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
};

export default DonorForm;
