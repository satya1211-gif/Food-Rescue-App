import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { getNearbyDonations } from '../services/api';
import { Phone, Clock, Scale, Navigation, CheckCircle } from 'lucide-react';
import axios from 'axios';

// Fix for default Leaflet marker icon issue in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Component to recenter map when location is found
const LocationMarker = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 13);
    }
  }, [position, map]);
  
  return position === null ? null : (
    <Marker position={position}>
      <Popup>You are currently here</Popup>
    </Marker>
  );
};

const ReceiverMap = ({ refreshTrigger }) => {
  const [center, setCenter] = useState(null); 
  const [donations, setDonations] = useState([]);
  const [claimAmounts, setClaimAmounts] = useState({});
  const [guestForm, setGuestForm] = useState(null); 
  const [guestDetails, setGuestDetails] = useState({ name: '', phoneNumber: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleClaimAmountChange = (id, value) => {
    setClaimAmounts({ ...claimAmounts, [id]: value });
  };

  const fetchDonations = async (lat, lng) => {
    try {
      setLoading(true);
      const res = await getNearbyDonations(lat, lng);
      if (res.success) {
        setDonations(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch nearby donations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setCenter([lat, lng]);
          fetchDonations(lat, lng);
        },
        (err) => {
          console.error(err);
          setError('Geolocation required to find nearby items.');
          setLoading(false);
          // Default location gracefully fallback
          const defaultLoc = [37.7749, -122.4194];
          setCenter(defaultLoc);
          fetchDonations(defaultLoc[0], defaultLoc[1]);
        }
      );
    } else {
      setError('Geolocation not supported.');
      setLoading(false);
    }
  }, [refreshTrigger]);

  const handleGetDirections = (coordinates) => {
    const [lng, lat] = coordinates;
    const mapUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    window.open(mapUrl, '_blank');
  };

  const handleClaimInitiate = (id, maxQuantity) => {
      if (!localStorage.getItem('token')) {
          setGuestForm(id);
      } else {
          handleClaim(id, maxQuantity);
      }
  };

  const handleClaim = async (id, maxQuantity, guestData = null) => {
    try {
      const claimedQuantity = claimAmounts[id] !== undefined ? claimAmounts[id] : maxQuantity;
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      
      const payload = { claimedQuantity };
      if (guestData) payload.guestDetails = guestData;

      const res = await axios.put(`${API_URL}/food/${id}/claim`, payload, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.data.success) {
         setGuestForm(null);
         setGuestDetails({name: '', phoneNumber: ''});
         if (res.data.data.status === 'Claimed') {
             setDonations(donations.filter(d => d._id !== id));
             alert("Item Fully Claimed! It has been removed from the public map.");
         } else {
             // Partial refresh layout replacing local index perfectly
             setDonations(donations.map(d => d._id === id ? res.data.data : d));
             alert("Partial Quantity Claimed Successfully!");
         }
      }
    } catch(err) {
      alert(err.response?.data?.error || "Failed to claim this item");
    }
  };

  if (!center) {
    return (
      <div className="h-96 w-full flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100">
        <p className="text-gray-500 animate-pulse font-medium">Locating your coordinate center...</p>
      </div>
    );
  }

  return (
    <div className="relative h-96 w-full rounded-xl overflow-hidden shadow-sm border border-gray-200">
      {error && (
        <div className="absolute top-0 w-full z-[1000] bg-orange-500 text-white p-2 text-center text-sm font-medium tracking-wide">
          {error}
        </div>
      )}
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%', zIndex: 10 }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={center} />
        {donations.map((donation) => {
          const [lng, lat] = donation.location.coordinates;
          return (
            <Marker key={donation._id} position={[lat, lng]}>
              <Popup>
                <div className="p-2 min-w-[200px] font-sans">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="bg-emerald-100 p-2 rounded-full">
                      <Scale className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-800 capitalize leading-tight">{donation.foodType}</h3>
                      <p className="text-xs font-semibold text-emerald-600">{donation.quantity} {donation.quantity === 1 ? 'packet' : 'packets'} available</p>
                    </div>
                  </div>
                  <div className="my-3 h-[1px] bg-slate-100"></div>
                  <div className="space-y-2">
                    <p className="flex items-start gap-2 text-sm text-slate-600">
                      <Clock className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
                      <span><strong>Expires:</strong><br/>{new Date(donation.expiryTime).toLocaleString()}</span>
                    </p>
                    {donation.contactPhone && (
                      <p className="flex items-center gap-2 text-sm text-slate-700 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="font-medium">{donation.contactPhone}</span>
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-2 mt-4 mb-2 bg-emerald-50 p-2 rounded-xl border border-emerald-100">
                    <label className="text-xs font-bold text-emerald-800 tracking-wide uppercase flex-1 ml-1">Claim Packets:</label>
                    <input 
                       type="number" 
                       min="1" 
                       step="1"
                       max={donation.quantity}
                       value={claimAmounts[donation._id] !== undefined ? claimAmounts[donation._id] : donation.quantity} 
                       onChange={(e) => handleClaimAmountChange(donation._id, Number(e.target.value))}
                       className="w-16 px-1 py-1 bg-white border border-emerald-200 shadow-sm rounded-lg text-sm font-bold text-emerald-700 text-center focus:ring-emerald-500 outline-none" 
                    />
                  </div>

                  {guestForm === donation._id ? (
                     <div className="bg-orange-50 border border-orange-200 p-2 rounded-xl mt-2 mb-2 shadow-inner">
                       <p className="text-xs font-bold text-orange-800 mb-2 uppercase tracking-wide">Guest Claim Interface</p>
                       <input 
                         type="text" 
                         placeholder="Your Full Name" 
                         value={guestDetails.name}
                         onChange={(e) => setGuestDetails({...guestDetails, name: e.target.value})}
                         className="w-full text-xs px-2 py-1.5 border border-orange-300 rounded mb-2 bg-white" 
                       />
                       <input 
                         type="tel" 
                         placeholder="Phone (e.g. +11234567890)" 
                         value={guestDetails.phoneNumber}
                         onChange={(e) => setGuestDetails({...guestDetails, phoneNumber: e.target.value})}
                         className="w-full text-xs px-2 py-1.5 border border-orange-300 rounded mb-3 bg-white" 
                       />
                       <div className="flex gap-2">
                         <button onClick={() => setGuestForm(null)} className="flex-1 bg-slate-200 text-slate-700 text-xs py-1.5 rounded-lg font-bold">Cancel</button>
                         <button onClick={() => handleClaim(donation._id, donation.quantity, guestDetails)} className="flex-1 bg-orange-600 text-white text-xs py-1.5 rounded-lg font-bold shadow-sm">Confirm Claim</button>
                       </div>
                     </div>
                  ) : (
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleClaimInitiate(donation._id, donation.quantity)}
                        className="flex-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold py-2 px-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-1 shadow-sm border border-emerald-200">
                        <CheckCircle className="w-4 h-4" />
                        Claim
                      </button>
                      <button 
                        onClick={() => handleGetDirections(donation.location.coordinates)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-1 shadow-sm">
                        <Navigation className="w-4 h-4" />
                        Route GPS
                      </button>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};

export default ReceiverMap;
