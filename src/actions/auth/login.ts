import Cookies from "js-cookie";
import jwt from "jsonwebtoken"; 

import {
  getDeviceDetails,
  getLocationWithFallback,
  getIpAddress,
} from "@/utils/deviceDetails";

export const loginUser = async (values: {
  email: "string";
  password: "string";
  ipAddress: "string";
  device: "string";
  location: "string";
  twoFactorToken?: string[];
}) => {
  const deviceDetails = getDeviceDetails();
  const location = await getLocationWithFallback();
  const ipAddress = await getIpAddress();

  const loginData = {
    ...values,
    device: deviceDetails.platform,
    location: location ? `${location.latitude},${location.longitude}` : null,
    ipAddress,
  };

  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  const endpoint = `${BASE_URL}/api/v1/Authentication/login`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(loginData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Something went wrong");
  }

  const responseData = await response.json();

  const accessToken = String(responseData.data.accessToken);
  const refreshToken = String(responseData.data.refreshToken);

  const decodedToken = jwt.decode(accessToken);

  if (!decodedToken || typeof decodedToken === "string") {
    throw new Error("Invalid token format");
  }

  const expirationTime = decodedToken.exp;
  if (!expirationTime) {
    throw new Error("Token does not contain expiration time");
  }

  const expiryDate = new Date(expirationTime * 1000);
  const expiryTime = Math.ceil(
    (expiryDate.getTime() - Date.now()) / (1000 * 60 * 60),
  );

  Cookies.set("accessToken", accessToken, {
    expires: expiryTime,
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  Cookies.set("refreshToken", refreshToken, {
    secure: true,
    sameSite: "strict",
    path: "/",
  });

  return responseData;
};
