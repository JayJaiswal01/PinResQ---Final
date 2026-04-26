import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "@/lib/types";

interface State {
  position: LatLng | null;
  error: string | null;
  loading: boolean;
}

/**
 * Wraps the browser geolocation API. Stores the result in localStorage so the
 * coordinates persist across navigation without re-prompting.
 */
export function useGeolocation(autoRequest = true) {
  const [state, setState] = useState<State>(() => {
    try {
      const cached = localStorage.getItem("pinresq_last_location");
      if (cached) {
        return { position: JSON.parse(cached), error: null, loading: false };
      }
    } catch {
      // ignore
    }
    return { position: null, error: null, loading: autoRequest };
  });

  const request = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ position: null, error: "Geolocation is not supported by this browser.", loading: false });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next: LatLng = {
          latitude: Number(pos.coords.latitude.toFixed(6)),
          longitude: Number(pos.coords.longitude.toFixed(6)),
        };
        try {
          localStorage.setItem("pinresq_last_location", JSON.stringify(next));
        } catch {
          // ignore
        }
        setState({ position: next, error: null, loading: false });
      },
      (err) => setState((s) => ({ ...s, error: err.message, loading: false })),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  useEffect(() => {
    if (autoRequest) request();
  }, [autoRequest, request]);

  return { ...state, request };
}
