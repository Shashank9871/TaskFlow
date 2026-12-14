const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const TASKS_ENDPOINT = `${API_BASE_URL}/api/tasks`;

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      ...options
    });
  } catch {
    throw new Error(
      "Unable to reach the TaskFlow API at http://localhost:5000. Please ensure the backend server is running."
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export async function fetchTasks({ status = "All", priority = "All", search = "" } = {}) {
  const params = new URLSearchParams();
  if (status && status !== "All") params.set("status", status);
  if (priority && priority !== "All") params.set("priority", priority);
  if (search.trim()) params.set("search", search.trim());

  const query = params.toString();
  const url = query ? `${TASKS_ENDPOINT}?${query}` : TASKS_ENDPOINT;
  return request(url);
}

export async function createTask(taskData) {
  return request(TASKS_ENDPOINT, {
    method: "POST",
    body: JSON.stringify(taskData)
  });
}

export async function updateTask(id, taskData) {
  return request(`${TASKS_ENDPOINT}/${id}`, {
    method: "PUT",
    body: JSON.stringify(taskData)
  });
}

export async function updateTaskStatus(id, status) {
  return request(`${TASKS_ENDPOINT}/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status })
  });
}

export async function deleteTask(id) {
  return request(`${TASKS_ENDPOINT}/${id}`, {
    method: "DELETE"
  });
}
