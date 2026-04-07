import { useState, useEffect } from "react";
import toast from "react-hot-toast";

export const useFetch = (apiFunction, options = {}) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { showToast = false, initialData = null } = options;

  const fetchData = async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await apiFunction(...args);
      setData(result.data || result);
      if (showToast) {
        toast.success("Data fetched successfully!");
      }
      return result;
    } catch (err) {
      setError(err.message || "Something went wrong");
      if (showToast) {
        toast.error(err.message || "Failed to fetch data");
      }
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (options.autoFetch !== false) {
      fetchData();
    }
  }, []);

  return {
    data: data || initialData,
    loading,
    error,
    refetch: fetchData,
    setData,
  };
};
