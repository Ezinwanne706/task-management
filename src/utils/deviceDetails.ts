// import platform from "platform";

// interface DeviceDetails {
//   platform: string | undefined;
// }

// interface Location {
//   latitude: number;
//   longitude: number;
// }

// const GET_IP = process.env.NEXT_PUBLIC_API_GET_IP_ADDRESS_URL;

// export const getDeviceDetails = (): DeviceDetails => {
//   const platformInfo = platform.parse(navigator.userAgent);

//   return {
//     platform: platformInfo.description || "Unknown platform",
//   };
// };

// export const getLocation = (): Promise<Location> => {
//   return new Promise((resolve, reject) => {
//     if (!navigator.geolocation) {
//       return reject(new Error("Geolocation is not supported by this browser."));
//     }

//     navigator.geolocation.getCurrentPosition(
//       (position) => {
//         const { latitude, longitude } = position.coords;
//         resolve({
//           latitude,
//           longitude,
//         });
//       },
//       (error) => reject(error),
//       {
//         enableHighAccuracy: false,
//         timeout: 10000,
//         maximumAge: 0,
//       }
//     );
//   });
// };

// export const getIpBasedLocation = async (): Promise<Location | null> => {
//   try {
//     const response = await fetch("https://ipapi.co/json/");
//     if (!response.ok) {
//       throw new Error("Failed to fetch IP-based location");
//     }
//     const data = await response.json();

//     if (data.latitude && data.longitude) {
//       return {
//         latitude: data.latitude,
//         longitude: data.longitude,
//       };
//     }
//     return null;
//   } catch (error) {
//     console.error("Failed to fetch IP-based location:", error);
//     return null;
//   }
// };

// export const getLocationWithFallback = async (): Promise<Location | null> => {
//   try {
//     const location = await getLocation();
//     return location;
//   } catch (error) {
//     console.warn(
//       "Browser location unavailable, falling back to IP-based location:",
//       error
//     );

//     try {
//       const ipLocation = await getIpBasedLocation();
//       return ipLocation;
//     } catch (ipError) {
//       console.error("IP-based location also failed:", ipError);
//       return null;
//     }
//   }
// };

// export const getIpAddress = async (): Promise<string | null> => {
//   try {
//     const response = await fetch(`${GET_IP}`);
//     if (!response.ok) {
//       throw new Error(`Error ${response.status}: Failed to fetch IP address`);
//     }
//     const data = await response.json();
//     return data.ip;
//   } catch (error) {
//     console.error("Failed to fetch IP address:", error);
//     return null;
//   }
// };
import platform from "platform";
interface DeviceDetails {
  platform: string | undefined;
}
interface Location {
  latitude: number;
  longitude: number;
}
const GET_IP = process.env.NEXT_PUBLIC_API_GET_IP_ADDRESS_URL;
export const getDeviceDetails = (): DeviceDetails => {
  const platformInfo = platform.parse(navigator.userAgent);
  return {
    platform: platformInfo.description || "Unknown platform",
  };
};
export const getLocation = (): Promise<Location> => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error("Geolocation is not supported by this browser."));
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        resolve({
          latitude,
          longitude,
        });
      },
      (error) => reject(error),
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  });
};
export const getIpBasedLocation = async (): Promise<Location | null> => {
  try {
    const response = await fetch("https://ipapi.co/json/");
    if (!response.ok) {
      throw new Error("Failed to fetch IP-based location");
    }
    const data = await response.json();
    if (data.latitude && data.longitude) {
      return {
        latitude: data.latitude,
        longitude: data.longitude,
      };
    }
    return null;
  } catch (error) {
    console.error("Failed to fetch IP-based location:", error);
    return null;
  }
};
export const getLocationWithFallback = async (): Promise<Location | null> => {
  try {
    const location = await getLocation();
    return location;
  } catch (error) {
    console.warn(
      "Browser location unavailable, falling back to IP-based location:",
      error
    );
    try {
      const ipLocation = await getIpBasedLocation();
      return ipLocation;
    } catch (ipError) {
      console.error("IP-based location also failed:", ipError);
      return null;
    }
  }
};
export const getIpAddress = async (): Promise<string | null> => {
  try {
    const response = await fetch(`${GET_IP}`);
    if (!response.ok) {
      throw new Error(`Error ${response.status}: Failed to fetch IP address`);
    }
    const data = await response.json();
    return data.ip;
  } catch (error) {
    console.error("Failed to fetch IP address:", error);
    return null;
  }
};