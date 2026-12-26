# Food-Rescue-App

A full-stack surplus food redistribution platform (built under **CREATE_X**) that connects food donors with nearby recipients and NGOs in real time. It uses geospatial radius filtering to match available food listings within **10 km**, interactive map visualization, and automated SMS notifications.

## Key Features
- **Geospatial Matching (10 km Radius):** Uses MongoDB **GeoJSON** queries to locate and filter surplus food donations near the recipient.
- **Interactive Map View:** Displays donor and pickup locations using **Leaflet.js**.
- **Real-Time SMS Alerts:** Sends automated pickup and listing notifications via the **Twilio** API.
- **Full-Stack Deployment:** Frontend hosted on **Vercel** and backend API hosted on **Render**.

## Tech Stack
- **Frontend:** React, Leaflet.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (GeoJSON geospatial queries)
- **Notifications:** Twilio SMS API
- **Deployment & Version Control:** Vercel, Render, Git, GitHub

## Architecture Overview
1. **Donor** posts surplus food details along with pickup coordinates.
2. **Express / Node.js API** stores the listing in **MongoDB** as a GeoJSON point.
3. **Geospatial Query** matches nearby recipients within a **10 km** radius.
4. **Leaflet.js** renders the locations on the map, and **Twilio** dispatches SMS alerts for timely pickup.

## Environment Variables
Create a `.env` file in your backend directory with your own credentials (never commit this file):

```env
MONGO_URI=your_mongodb_connection_string
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number
PORT=5000
```

## Local Setup

1. Clone the repository:
   `git clone https://github.com/satya1211-gif/Food-Rescue-App.git`
   `cd Food-Rescue-App`

2. Install dependencies & run the backend:
   `cd backend && npm install && npm start`

3. Install dependencies & run the frontend (in a new terminal):
   `cd ../frontend && npm install && npm run dev`
