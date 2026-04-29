/**
 * Cấu hình toàn cục cho client
 * Thay đổi API_URL tại đây khi deploy lên server thật
 */
const API_URL = "http://localhost:3000";

/** Helper: lấy Authorization header từ localStorage */
function authHeader() {
  return { Authorization: "Bearer " + localStorage.getItem("apitoken") };
}

/**
 * Helper AJAX với auth token sẵn
 * @param {object} options - jQuery AJAX options (type, url, data, success, error)
 */
function apiRequest(options) {
  return $.ajax({
    ...options,
    url: API_URL + options.url,
    headers: { ...authHeader(), ...(options.headers || {}) },
    dataType: options.dataType || "JSON",
  });
}
