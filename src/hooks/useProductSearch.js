import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const controllerRef = useRef(null);

  const refetch = useCallback(() => {
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.abort();
    }
    const controller = new AbortController();
    controllerRef.current = controller;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get('/products', {
          params,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setData(Array.isArray(res.data?.data) ? res.data.data : []);
        setTotal(typeof res.data?.total === 'number' ? res.data.total : 0);
      } catch (err) {
        if (
          controller.signal.aborted ||
          err?.code === 'ERR_CANCELED' ||
          err?.name === 'CanceledError'
        ) {
          return;
        }
        const message =
          err.response?.data?.message ||
          err.message ||
          'Không thể tải danh sách sản phẩm';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [params.q, params.category, params.status, params.page, params.limit, reloadKey]);

  return { data, setData, total, loading, error, refetch };
}
