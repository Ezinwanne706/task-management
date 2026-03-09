export const verifyEmail = async (values: { email: string; token: string }) => {
  const verifyEmailFormData = {
    email: values.email,
    token: values.token,
  };

  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`; 

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(verifyEmailFormData),
  });

  const contentType = response.headers.get("content-type");

  if (!response.ok) {
    if (contentType && contentType.includes("application/json")) {
      const text = await response.text();
      if (text) {
        const errorData = JSON.parse(text);
        throw new Error(errorData.message || "Something went wrong");
      }
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  if (contentType && contentType.includes("application/json")) {
    const text = await response.text();
    if (text) {
      return JSON.parse(text);
    }
  }

  return response;
};
