// const BACKEND_URL = "http://localhost:3000/";
const BACKEND_URL = "https://currency-convertor-server.vercel.app/";

import axios from "axios";

export const api = axios.create({
    baseURL: BACKEND_URL,
});