const API_BASE_URL = "http://localhost:5000/api"

async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(url, config)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error("API request failed:", error)
    throw error
  }
}

export const driverApi = {
  getAll: () => apiRequest("/drivers"),
  create: (data) =>
    apiRequest("/drivers", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiRequest(`/drivers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiRequest(`/drivers/${id}`, {
      method: "DELETE",
    }),
}

export const phoneApi = {
  getAll: () => apiRequest("/phones"),
  create: (data) =>
    apiRequest("/phones", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiRequest(`/phones/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id) =>
    apiRequest(`/phones/${id}`, {
      method: "DELETE",
    }),
}

export const assignmentApi = {
  getAll: () => apiRequest("/assignments"),
  create: (data) =>
    apiRequest("/assignments", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  return: (id) =>
    apiRequest(`/assignments/${id}/return`, {
      method: "PUT",
    }),
}

export const repairApi = {
  getAll: () => apiRequest("/repairs"),
  create: (data) =>
    apiRequest("/repairs", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id, data) =>
    apiRequest(`/repairs/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
}

export const dashboardApi = {
  getStats: () => apiRequest("/dashboard/stats"),
}
