import axios from "axios";

const API_HOST = window.location.hostname || "localhost";

const api = axios.create({
  baseURL: `http://${API_HOST}:8080/api`,
  headers: { "Content-Type": "application/json" },
});
export const getAllFoods = () => api.get("/foods");
export const searchFoods = (keyword) => api.get(`/foods/search?keyword=${keyword}`);
export const filterVegFoods = (isVeg) => api.get(`/foods/veg?isVeg=${isVeg}`);
export const registerUser = (userData) => api.post("/auth/register", userData);
export const loginUser = (credentials) => api.post("/auth/login", credentials);
export const createPaymentOrder = (amount) => api.post("/orders/create-payment", { amount });
export const verifyAndPlaceOrder = (orderPayload) => api.post("/orders/verify-and-place", orderPayload);
export const getUserOrders = (userId) => api.get(`/orders/user/${userId}`);
export const getAllOrders = () => api.get("/orders");
export const updateOrderStatus = (orderId, status) => api.put(`/orders/${orderId}/status?status=${status}`);

export default api;