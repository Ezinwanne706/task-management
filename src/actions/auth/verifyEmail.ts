// /* eslint-disable @typescript-eslint/no-unused-vars */
// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use server";

// export interface VerifyEmailResponse {
//   statusCode: number;
//   status: boolean;
//   message: string;
//   data: any;
// }

// export const verifyEmail = async (
//   email: string,
//   token: string,
//   invitationCode?: string,
// ): Promise<VerifyEmailResponse> => {
//   try {
//     const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
//     const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

//     if (!BASE_URL) {
//       throw new Error("Authentication API base URL not configured");
//     }

//     const endpoint = `${BASE_URL}/api/v1/Authentication/verify-email`;

//     const body: any = {
//       email,
//       token,
//       otp: token,
//       code: token,
//     };

//     if (invitationCode) {
//       body.invitationCode = invitationCode;
//       body.inviteCode = invitationCode;
//     }

//     try {
//       const response = await fetch(endpoint, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Accept: "application/json",
//           Origin: APP_URL,
//         },
//         body: JSON.stringify(body),
//       });

//       const text = await response.text();
//       let data: any = {};

//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch {
//           data = { message: text };
//         }
//       }

//       if (response.ok) {
//         return {
//           statusCode: response.status,
//           status: true,
//           message: data.message || "Verification successful",
//           data: data.data || null,
//         };
//       }

//       if (response.status === 400 && data.message) {
//         return {
//           statusCode: 400,
//           status: false,
//           message: data.message,
//           data: null,
//         };
//       }
//     } catch {
//       // connection error — fall through to generic failure
//     }

//     return {
//       statusCode: 400,
//       status: false,
//       message: "Verification failed. Please ensure your OTP is correct.",
//       data: null,
//     };
//   } catch (error: any) {
//     return {
//       statusCode: 500,
//       status: false,
//       message: error.message || "Internal server error",
//       data: null,
//     };
//   }
// };


/* eslint-disable @typescript-eslint/no-explicit-any */

export interface VerifyEmailPayload {
  email: string;
  token: string;
}

export interface VerifyEmailResponse {
  statusCode: number;
  status: boolean;
  message: string;
  data?: {
    accessToken?: string;
    refreshToken?: string;
    [key: string]: any;
  } | null;
}

export async function verifyEmail(
  payload: VerifyEmailPayload,
): Promise<VerifyEmailResponse> {
  const BASE_URL = process.env.NEXT_PUBLIC_AUTHENTICATION_API_BASE_URL;
  if (!BASE_URL) {
    return {
      statusCode: 500,
      status: false,
      message: "Authentication API is not configured",
      data: null,
    };
  }

  const email = payload.email?.trim().toLowerCase();
  const token = payload.token?.trim();

  if (!email || !token) {
    return {
      statusCode: 400,
      status: false,
      message: "Email and verification code are required",
      data: null,
    };
  }

  try {
    const endpoint = `${BASE_URL.replace(/\/+$/, "")}/api/v1/Authentication/verify-email`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, token }),
      cache: "no-store",
    });

    const text = await response.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text || "Invalid server response" };
    }

    const ok =
      response.ok && (data.status === true || data.statusCode === 200);

    return {
      statusCode: data.statusCode ?? response.status,
      status: ok,
      message:
        data.message ||
        (ok ? "Email verified successfully" : "Email verification failed"),
      data: data.data ?? null,
    };
  } catch (error: any) {
    return {
      statusCode: 500,
      status: false,
      message: error?.message || "Unable to verify email",
      data: null,
    };
  }
}