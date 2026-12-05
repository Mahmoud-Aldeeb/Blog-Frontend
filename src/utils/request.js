import axios from "axios";

// In production (Vercel) set REACT_APP_API_URL in the project Environment Variables.
// In development we fall back to the local backend.
const request = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000",
});

export default request;
