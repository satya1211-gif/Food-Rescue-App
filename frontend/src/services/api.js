import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL ? `${import.meta.env.VITE_API_URL}/food` : 'http://localhost:5000/api/food';

export const createDonation = async (data) => {
  const response = await axios.post(`${API_URL}/`, data);
  return response.data;
};

export const getNearbyDonations = async (lat, lng) => {
  const response = await axios.get(`${API_URL}/nearby`, {
    params: { lat, lng }
  });
  return response.data;
};
