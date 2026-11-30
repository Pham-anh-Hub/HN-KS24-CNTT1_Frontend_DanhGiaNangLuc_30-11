import { useCallback, useEffect, useRef, useState } from 'react';
import {
  createProduct,
  getCategories,
  getProducts,
  removeProduct,
  updateProduct,
} from '../utils/productsAPI';

export function useGetProducts(params = { page: 1, limit: 12 }) {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const fetchProducts = useCallback(async () => {
    if (abortRef.current) {
      abortRef.current.abort();
    }
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const result = await getProducts(params, { signal: controller.signal });
      if (controller.signal.aborted) return;
      setProducts(Array.isArray(result?.data) ? result.data : []);
      setTotal(typeof result?.total === 'number' ? result.total : 0);
    } catch (err) {
      if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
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
  }, [params.page, params.limit, params.q, params.category, params.status]);

  useEffect(() => {
    fetchProducts();
    return () => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
    };
  }, [fetchProducts]);

  return { products, setProducts, total, loading, error, refetch: fetchProducts };
}

export function useGetCategories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;
    getCategories()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return categories;
}

export function useAddNewProduct() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addProduct = async (payload) => {
    setLoading(true);
    setError(null);
    try {
      return await createProduct(payload);
    } catch (err) {
      const message = err.response?.data?.message || 'Thêm sản phẩm thất bại';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addProduct, loading, error };
}

export function useUpdateProduct() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const editProduct = async (id, payload) => {
    setLoading(true);
    setError(null);
    try {
      return await updateProduct(id, payload);
    } catch (err) {
      const message = err.response?.data?.message || 'Cập nhật sản phẩm thất bại';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { editProduct, loading, error };
}

export function useDeleteProduct() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteProduct = async (id) => {
    setLoading(true);
    setError(null);
    try {
      return await removeProduct(id);
    } catch (err) {
      const message = err.response?.data?.message || 'Xoá sản phẩm thất bại';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { deleteProduct, loading, error };
}
