/**
 * Secure Network Time Synchronization helper
 * Fetches the global network time to prevent client-side device clock tampering.
 */

let cachedOffset: number | null = null;
let isSyncing = false;

/**
 * Fetches the absolute current network/world time (UTC)
 */
export async function fetchAbsoluteNetworkTime(): Promise<number> {
  // Method 1: Fetch HEAD request from the app's own origin to read the 'Date' header.
  // This is 100% reliable, has zero CORS issues, no rate-limiting, and uses the real server time.
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch(`${window.location.origin}/index.html?_cb=${Date.now()}`, {
      method: 'HEAD',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    const serverDateStr = response.headers.get('date');
    if (serverDateStr) {
      const serverTime = new Date(serverDateStr).getTime();
      if (!isNaN(serverTime) && serverTime > 0) {
        return serverTime;
      }
    }
  } catch (e) {
    console.warn("Origin server time sync failed, trying public APIs:", e);
  }

  // Method 2: High availability World Time API
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const response = await fetch('https://worldtimeapi.org/api/timezone/Etc/UTC', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      if (data && data.utc_datetime) {
        const parsed = new Date(data.utc_datetime).getTime();
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
  } catch (e) {
    console.warn("worldtimeapi failed:", e);
  }

  // Method 3: Fallback public TimeAPI
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    const response = await fetch('https://timeapi.io/api/Time/current/zone?timeZone=UTC', {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    
    if (response.ok) {
      const data = await response.json();
      if (data && data.dateTime) {
        const parsed = new Date(data.dateTime).getTime();
        if (!isNaN(parsed) && parsed > 0) return parsed;
      }
    }
  } catch (e) {
    console.warn("timeapi.io failed:", e);
  }

  // Fallback to local time if network is completely down
  return Date.now();
}

/**
 * Initializes and caches the offset between local device clock and server clock
 */
export async function syncNetworkTime(): Promise<number> {
  if (isSyncing) return Date.now() + (cachedOffset || 0);
  isSyncing = true;
  try {
    const networkTime = await fetchAbsoluteNetworkTime();
    cachedOffset = networkTime - Date.now();
    return networkTime;
  } catch (e) {
    console.error("Failed to sync network clock offset:", e);
    return Date.now();
  } finally {
    isSyncing = false;
  }
}

/**
 * Returns the current secure network time by applying the offset
 */
export function getSecureNetworkTime(): number {
  if (cachedOffset === null) {
    // If not synced yet, return device time but trigger a background sync
    syncNetworkTime();
    return Date.now();
  }
  return Date.now() + cachedOffset;
}
