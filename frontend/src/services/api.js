const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const request = async (endpoint, options = {}) => {
  const { token, body, ...rest } = options;

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...rest,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const json = await response.json().catch(() => ({}));

  if (!response.ok || json.success === false) {
    const err = new Error(json.message || "Request failed");
    err.status = response.status;
    throw err;
  }

  return json.data;
};

export const registerUser = (payload) =>
  request("/auth/register", { method: "POST", body: payload });

export const loginUser = (payload) =>
  request("/auth/login", { method: "POST", body: payload });

export const fetchHubs = () => request("/hubs", { method: "GET" });

export const toggleHubOperational = (hubId, token) =>
  request(`/hubs/${hubId}`, { method: "PATCH", token });

export const bookParcel = (payload, token) =>
  request("/parcels", { method: "POST", body: payload, token });

export const fetchMyParcels = (token) =>
  request("/parcels/my", { method: "GET", token });

export const fetchAllParcels = (token) =>
  request("/parcels", { method: "GET", token });

export const cancelParcel = (parcelId, token) =>
  request(`/parcels/${parcelId}/cancel`, { method: "PATCH", token });

export const updateParcelStatus = (parcelId, status, token) =>
  request(`/parcels/${parcelId}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });
