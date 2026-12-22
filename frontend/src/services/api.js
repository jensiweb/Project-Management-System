import axios from "axios";

const API = axios.create({
  baseURL: "https://project-management-system-y3pe.onrender.com/api",
  // baseURL: "http://localhost:5000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
