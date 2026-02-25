import axios from "axios";

const rawApiBase = import.meta.env.VITE_API_URL?.trim();
const baseURL = rawApiBase ? rawApiBase.replace(/\/+$/, "") : "";

export const api = axios.create({
  baseURL,
  withCredentials: true,
});
