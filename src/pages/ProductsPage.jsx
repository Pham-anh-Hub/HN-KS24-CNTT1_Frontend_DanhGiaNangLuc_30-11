import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ConfirmForm } from '../components/ConfirmForm';
import { Pagination } from '../components/Pagination';
import ProductTable from '../components/ProductTable';
import { ToastSuccess } from '../components/ToastSuccess';
import {
  useDeleteProduct,
  useGetCategories,
} from '../hooks/useProducts';
import useProductSearch from '../hooks/useProductSearch';

const PAGE_LIMIT = 12;

export default function ProductsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') || '';
  const categoryFilter = searchParams.get('category') || '';
  const statusFilter = searchParams.get('status') || '';
  const parsedPage = Number(searchParams.get('page') || '1');
  const page = Number.isInteger(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(urlQuery);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const updateParams = useCallback(
    (updates) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(updates).forEach(([key, value]) => {
          if (
            value === '' ||
            value === null ||
            value === undefined ||
            (key === 'page' && Number(value) <= 1)
          ) {
            next.delete(key);
          } else {
            next.set(key, String(value));
          }
        });
        return next;
      });
    },
    [setSearchParams]
  );

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === urlQuery) return;
    const timer = setTimeout(() => {
      updateParams({ q: trimmed, page: 1 });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlQuery, updateParams]);

  const {
    data: products,
    setData: setProducts,
    total,
    loading,
    error,
    refetch,
  } = useProductSearch({
    page,
    limit: PAGE_LIMIT,
    q: urlQuery,
    category: categoryFilter,
    status: statusFilter,
  });

  const categories = useGetCategories();
  const { deleteProduct, loading: deleting } = useDeleteProduct();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const categoryMap = useMemo(() => {
    const map = {};
    for (const c of categories) {
      map[c.id] = c.name;
    }
    return map;
  }, [categories]);

  const handleCloseToast = useCallback(() => {
    setToastMessage('');
  }, []);

  const handleFormSuccess = useCallback(
    (message) => {
      setToastMessage(message);
      if (message === 'Đã thêm sản phẩm') {
        navigate('/products');
        if (page === 1 && !urlQuery && !categoryFilter && !statusFilter) {
          refetch();
        }
      } else {
        navigate({ pathname: '/products', search: location.search });
        refetch();
      }
    },
    [navigate, location.search, page, urlQuery, categoryFilter, statusFilter, refetch]
  );

  const handleCloseForm = useCallback(() => {
    navigate({ pathname: '/products', search: location.search });
  }, [navigate, location.search]);

  const handleStatusChange = (e) => {
    updateParams({ status: e.target.value, page: 1 });
  };

  const handleCategoryChange = (e) => {
    updateParams({ category: e.target.value, page: 1 });
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    try {
      await deleteProduct(deleteTarget.id);
      const remainingOnPage = products.length - 1;
      setDeleteTarget(null);
      setToastMessage('Đã xoá sản phẩm');
      if (remainingOnPage === 0 && page > 1) {
        updateParams({ page: page - 1 });
      } else {
        setProducts((prev) => prev.filter((item) => item.id !== deleteTarget.id));
        refetch();
      }
    } catch {
      setDeleteTarget(null);
      setToastMessage('Xoá sản phẩm thất bại');
    }
  };

  return (
    <div className="dataTable">
      <ToastSuccess message={toastMessage} onClose={handleCloseToast} />

      <div className="title-btn">
        <h1>Sản phẩm</h1>
        <button
          type="button"
          className="add-button"
          data-testid="add-button"
          onClick={() => navigate({ pathname: '/products/new', search: location.search })}
        >
          Thêm sản phẩm
        </button>
      </div>

      {/* Cụm tìm kiếm & lọc */}
      <div className="filter-block">
        <input
          type="text"
          className="search-input"
          placeholder="Tìm kiếm"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          data-testid="search-input"
        />
        <div id="filter-block">
          <select
            name="status"
            className="status-filter"
            value={statusFilter}
            onChange={handleStatusChange}
            data-testid="status-filter"
          >
            <option value="">Tất cả</option>
            <option value="active">Đang kinh doanh</option>
            <option value="inactive">Ngừng kinh doanh</option>
          </select>
          <select
            name="category"
            className="category-filter"
            value={categoryFilter}
            onChange={handleCategoryChange}
            data-testid="category-filter"
          >
            <option value="">Tất cả</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading" data-testid="loading">
          Đang tải...
        </div>
      ) : error ? (
        <div className="error-box">
          <p className="error-message" data-testid="error-message">
            {error}
          </p>
          <button
            type="button"
            className="retry-button"
            data-testid="retry-button"
            onClick={refetch}
          >
            Thử lại
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="empty-state" data-testid="empty-state">
          Không có sản phẩm nào
        </div>
      ) : (
        <>
          <ProductTable
            products={products}
            categoryNames={categoryMap}
            onEdit={(product) =>
              navigate({
                pathname: `/products/${product.id}/edit`,
                search: location.search,
              })
            }
            onDelete={(product) => setDeleteTarget(product)}
          />
          <Pagination
            page={page}
            total={total}
            limit={PAGE_LIMIT}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <Outlet
        context={{
          categories,
          onClose: handleCloseForm,
          onSuccess: handleFormSuccess,
        }}
      />

      <ConfirmForm
        product={deleteTarget}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
