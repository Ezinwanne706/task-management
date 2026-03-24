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
  browser?: string;
  os?: string;
  description?: string;
}

interface Location {
  latitude: number;
  longitude: number;
}

// Get IP service URL with fallback
const GET_IP = process.env.NEXT_PUBLIC_API_GET_IP_ADDRESS_URL;

// List of backup IP services for when the primary fails
const BACKUP_IP_SERVICES = [
  'https://api.ipify.org?format=json',
  'https://api.myip.com',
  'https://ipapi.co/json/',
];

export const getDeviceDetails = (): DeviceDetails => {
  // Handle server-side rendering
  if (typeof window === 'undefined' || !navigator) {
    return {
      platform: "server",
    };
  }

  try {
    const platformInfo = platform.parse(navigator.userAgent);
    
    return {
      platform: platformInfo.description || "Unknown platform",
      browser: platformInfo.name,
      os: platformInfo.os?.toString(),
      description: platformInfo.description,
    };
  } catch (error) {
    console.warn("Failed to parse platform details:", error);
    return {
      platform: navigator.platform || "Unknown platform",
    };
  }
};

export const getLocation = (): Promise<Location> => {
  return new Promise((resolve, reject) => {
    // Handle server-side rendering
    if (typeof window === 'undefined' || !navigator) {
      return reject(new Error("Geolocation not available on server"));
    }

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
      (error) => {
        console.warn("Geolocation error:", error);
        reject(error);
      },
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
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch("https://ipapi.co/json/", {
      signal: controller.signal,
    });
    
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Failed to fetch IP-based location: ${response.status}`);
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
    console.warn("Failed to fetch IP-based location:", error);
    return null;
  }
};

export const getLocationWithFallback = async (): Promise<Location | null> => {
  // Don't run on server
  if (typeof window === 'undefined') {
    return null;
  }

  // Try browser geolocation first
  try {
    const location = await getLocation();
    console.log("📍 Got location from browser:", location);
    return location;
  } catch (error) {
    console.warn(
      "Browser location unavailable, falling back to IP-based location:",
      error
    );

    // Fallback to IP-based location
    try {
      const ipLocation = await getIpBasedLocation();
      if (ipLocation) {
        console.log("📍 Got location from IP:", ipLocation);
      }
      return ipLocation;
    } catch (ipError) {
      console.error("IP-based location also failed:", ipError);
      return null;
    }
  }
};

/**
 * Get IP address with multiple fallback services
 */
export const getIpAddress = async (): Promise<string | null> => {
  // Handle server-side rendering
  if (typeof window === 'undefined') {
    return '127.0.0.1';
  }

  // Try the configured IP service first
  if (GET_IP) {
    try {
      console.log(`🌐 Attempting to fetch IP from configured service: ${GET_IP}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const response = await fetch(GET_IP, {
        signal: controller.signal,
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const ip = data.ip;
        
        if (ip && typeof ip === 'string' && ip.trim() !== '') {
          console.log(`✅ Successfully got IP from configured service:`, ip);
          return ip;
        }
      } else {
        console.log(`Configured service returned ${response.status}, trying backups...`);
      }
    } catch (error) {
      console.log(`⚠️ Failed to fetch from configured service:`, error);
    }
  } else {
    console.log('⚠️ No IP service configured, using fallback services...');
  }

  // Try backup IP services
  for (const service of BACKUP_IP_SERVICES) {
    try {
      console.log(`🌐 Attempting to fetch IP from backup: ${service}`);
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const response = await fetch(service, {
        signal: controller.signal,
        mode: 'cors',
        headers: {
          'Accept': 'application/json',
        },
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        console.log(`Backup service ${service} returned ${response.status}`);
        continue;
      }

      const data = await response.json();
      
      // Different services return IP in different fields
      let ip = null;
      
      if (service.includes('ipify')) {
        ip = data.ip;
      } else if (service.includes('myip')) {
        ip = data.ip;
      } else if (service.includes('ipapi')) {
        ip = data.ip;
      } else {
        ip = data.ip || data?.ip;
      }
      
      if (ip && typeof ip === 'string' && ip.trim() !== '') {
        console.log(`✅ Successfully got IP from backup service:`, ip);
        return ip;
      }
    } catch (error) {
      console.log(`⚠️ Failed to fetch from backup ${service}:`, error);
      continue;
    }
  }

  // Final fallback - return a placeholder IP
  console.warn('⚠️ All IP services failed, using fallback IP');
  return '0.0.0.0';
};

// Check if we're in development mode
export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};

// Get a mock IP for development (optional)
export const getMockIp = (): string => {
  return '192.168.1.100';
};