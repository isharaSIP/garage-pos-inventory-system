'use client';

/**
 * Custom Fetch Hook
 * 
 * A reusable hook for data fetching with loading/error states
 * and a refetch capability.
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * Fetch data from a URL with automatic loading and error handling.
 * @param {string} url - The URL to fetch from
 * @param {Object} options - Optional fetch options (method, headers, etc.)
 * @returns {{ data: any, loading: boolean, error: string|null, refetch: Function }}
 */
export function useFetch(url, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    // Don't fetch if no URL is provided
    if (!url) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(url, options);
      const json = await res.json();

      if (res.ok) {
        setData(json);
      } else {
        setError(json.error || 'Something went wrong');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Fetch on mount and when url changes
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
