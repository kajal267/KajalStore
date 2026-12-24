
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8080/api"
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Let Axios/browser set multipart Content-Type and boundary.
    if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
    } else if (config.data && typeof config.data === "object") {
        config.headers["Content-Type"] = "application/json";
    }

    return config;
});

export default api;
