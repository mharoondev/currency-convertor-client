const BACKEND_URL = "http://localhost:3000/";

import axios from "axios";

export const api = axios.create({
    baseURL: BACKEND_URL,
});