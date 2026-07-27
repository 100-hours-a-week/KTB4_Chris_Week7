const API_BASE_URL = "http://localhost:8080";

class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);

    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const readResponseBody = async (response) => {
  if (response.status === 204) {
    return null;
  }

  const responseText = (await response.text()).trim();

  if (!responseText) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("json")) {
    try {
      return JSON.parse(responseText);
    } catch (error) {
      console.error("JSON 응답 변환 오류:", error);

      return responseText;
    }
  }

  return responseText;
};

const getDefaultErrorMessage = (status) => {
  switch (status) {
    case 400:
      return "입력한 요청 정보를 확인해주세요.";

    case 401:
      return "로그인이 필요하거나 로그인 정보가 올바르지 않습니다.";

    case 403:
      return "요청을 처리할 권한이 없습니다.";

    case 404:
      return "요청한 데이터를 찾을 수 없습니다.";

    case 409:
      return "이미 사용 중인 정보입니다.";

    case 500:
      return "서버에서 오류가 발생했습니다.";

    default:
      return "요청 처리에 실패했습니다.";
  }
};

const request = async (path, options = {}) => {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,

      credentials: "include",

      headers: {
        Accept: "application/json, text/plain, */*",

        ...(options.body
          ? {
              "Content-Type": "application/json",
            }
          : {}),

        ...(options.headers ?? {}),
      },
    });
  } catch (error) {
    console.error("서버 연결 오류:", error);

    throw new ApiError("백엔드 서버에 연결할 수 없습니다.", {
      status: 0,
      code: "network_error",
    });
  }

  const result = await readResponseBody(response);

  if (!response.ok) {
    const errorData =
      result !== null && typeof result === "object" ? result : null;

    const errorMessage =
      typeof result === "string" && result.trim()
        ? result.trim()
        : errorData?.detail ||
          errorData?.message ||
          getDefaultErrorMessage(response.status);

    throw new ApiError(errorMessage, {
      status: response.status,
      code: errorData?.code,
    });
  }

  return result;
};

export const login = (data) => {
  return request("/login", {
    method: "POST",

    body: JSON.stringify(data),
  });
};

export const logout = () => {
  return request("/logout", {
    method: "POST",
  });
};

export const signup = (data) => {
  return request("/signup", {
    method: "POST",

    body: JSON.stringify(data),
  });
};

export const getPosts = () => {
  return request("/posts");
};

export const getPost = (id) => {
  return request(`/posts/${encodeURIComponent(id)}`);
};

export const createPost = (data) => {
  return request("/posts", {
    method: "POST",

    body: JSON.stringify(data),
  });
};

export const updatePost = (id, data) => {
  return request(`/posts/${encodeURIComponent(id)}`, {
    method: "PATCH",

    body: JSON.stringify(data),
  });
};

export const deletePost = (id) => {
  return request(`/posts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
};
