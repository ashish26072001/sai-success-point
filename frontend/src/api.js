const API_BASE = `${(import.meta.env.VITE_API_URL || "http://localhost:7000").replace(
  /\/+$/,
  ""
)}/api`;

export const PDF_UPLOAD_ADMIN_EMAIL = (
  import.meta.env.VITE_PDF_UPLOAD_ADMIN_EMAIL || "ashuboura016@gmail.com"
)
  .trim()
  .toLowerCase();

export const CLASS_OPTIONS = [
  { value: "5", label: "Class 5" },
  { value: "6", label: "Class 6" },
  { value: "7", label: "Class 7" },
  { value: "8", label: "Class 8" },
  { value: "9", label: "Class 9" },
  { value: "10", label: "Class 10" },
  { value: "11", label: "Class 11" },
  { value: "12", label: "Class 12" },
];

export const apiRequest = async (path, { token, method = "GET", body } = {}) => {
  const headers = {};
  let requestBody = body;

  if (token) headers.Authorization = `Bearer ${token}`;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    requestBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: requestBody,
    });
  } catch {
    throw new Error("Unable to reach the Sai Success Point server. Check that the API is running.");
  }

  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }

  if (!response.ok) {
    const error = new Error(result.message || "The request could not be completed.");
    error.status = response.status;
    throw error;
  }

  return result;
};
