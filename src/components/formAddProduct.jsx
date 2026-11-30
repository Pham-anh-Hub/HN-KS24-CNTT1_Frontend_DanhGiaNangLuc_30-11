import { useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { useAddNewProduct, useUpdateProduct } from '../hooks/useProducts';
import { getCategories, getProductById } from '../utils/productsAPI';

const SKU_REGEX = /^[A-Z]{4}-\d{3}$/;

function validateForm(data) {
  const errors = {};
  const trimmedName = String(data.name ?? '').trim();

  if (trimmedName.length < 3 || trimmedName.length > 100) {
    errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';
  }

  if (!SKU_REGEX.test(String(data.sku ?? ''))) {
    errors.sku = 'SKU phải đúng dạng ABCD-123 (4 chữ in hoa, gạch ngang, 3 chữ số)';
  }

  if (!data.category) {
    errors.category = 'Vui lòng chọn danh mục';
  }

  const priceNum = Number(data.price);
  if (data.price === '' || data.price === null || Number.isNaN(priceNum) || priceNum <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockNum = Number(data.stock);
  if (
    data.stock === '' ||
    data.stock === null ||
    !Number.isInteger(stockNum) ||
    stockNum < 0
  ) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export function FormAddProduct({
  categories: propCategories,
  onClose: propOnClose,
  onSuccess: propOnSuccess,
}) {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const outletContext = useOutletContext() || {};

  const categoriesFromParent = propCategories ?? outletContext.categories;
  const onClose = propOnClose ?? outletContext.onClose ?? (() => navigate('/products'));
  const onSuccess = propOnSuccess ?? outletContext.onSuccess;

  const [categories, setCategories] = useState(categoriesFromParent || []);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(isEdit);
  const [notFoundError, setNotFoundError] = useState(null);

  const submittingRef = useRef(false);
  const { addProduct, loading: adding } = useAddNewProduct();
  const { editProduct, loading: updating } = useUpdateProduct();
  const isSubmitting = adding || updating;

  useEffect(() => {
    if (Array.isArray(categoriesFromParent) && categoriesFromParent.length > 0) {
      setCategories(categoriesFromParent);
      return;
    }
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
  }, [categoriesFromParent]);

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    setLoadingInitial(true);
    setNotFoundError(null);

    getProductById(id)
      .then((product) => {
        if (!active) return;
        setFormData({
          name: product.name ?? '',
          sku: product.sku ?? '',
          category: product.category ?? '',
          price: product.price !== undefined ? String(product.price) : '',
          stock: product.stock !== undefined ? String(product.stock) : '',
          status: product.status ?? 'active',
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) {
          setNotFoundError('Không tìm thấy sản phẩm');
        } else {
          setNotFoundError(
            err.response?.data?.message || 'Không thể tải thông tin sản phẩm'
          );
        }
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current || isSubmitting) return;

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    submittingRef.current = true;
    setFieldErrors({});
    setFormError(null);

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku,
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      status: formData.status,
    };

    try {
      if (isEdit) {
        const updated = await editProduct(id, payload);
        if (onSuccess) {
          onSuccess('Đã cập nhật sản phẩm', updated);
        } else {
          navigate('/products');
        }
      } else {
        const created = await addProduct(payload);
        if (onSuccess) {
          onSuccess('Đã thêm sản phẩm', created);
        } else {
          navigate('/products');
        }
      }
    } catch (err) {
      const status = err.response?.status;
      const serverData = err.response?.data;
      if (status === 409 || serverData?.field === 'sku') {
        setFieldErrors((prev) => ({
          ...prev,
          sku: serverData?.message || 'SKU đã tồn tại',
        }));
      } else if (status === 404) {
        setNotFoundError('Không tìm thấy sản phẩm');
      } else if (serverData?.field) {
        setFieldErrors((prev) => ({
          ...prev,
          [serverData.field]: serverData.message,
        }));
      } else {
        setFormError(serverData?.message || 'Đã xảy ra lỗi, vui lòng thử lại');
      }
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="layout">
      <div className="popup-modal">
        {loadingInitial ? (
          <div className="form-content popup-state">
            <div className="loading" data-testid="loading">
              Đang tải...
            </div>
          </div>
        ) : notFoundError ? (
          <div>
            <div className="form-header">
              <h2>Thông báo</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={onClose}
                aria-label="Đóng"
              >
                &#10540;
              </button>
            </div>
            <div className="form-content">
              <p className="error-message" data-testid="error-message">
                {notFoundError}
              </p>
              <div className="btn-block">
                <button type="button" className="edit-btn" onClick={onClose}>
                  Đóng
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="product-form"
            data-testid="product-form"
            noValidate
          >
            <div className="form-header">
              <h2>{isEdit ? 'Sửa sản phẩm' : 'Thêm mới sản phẩm'}</h2>
              <button
                type="button"
                className="modal-close-btn"
                onClick={onClose}
                disabled={isSubmitting}
                aria-label="Đóng"
              >
                &#10540;
              </button>
            </div>

            <div className="form-content">
              {formError && (
                <p className="error-message" data-testid="error-message">
                  {formError}
                </p>
              )}

              <div className="form-item">
                <label htmlFor="name">Tên sản phẩm</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  onChange={handleChange}
                  value={formData.name}
                  placeholder="VD: Điện thoại Zen X2"
                />
                {fieldErrors.name && (
                  <span
                    className="field-error field-error-name"
                    data-testid="field-error-name"
                  >
                    {fieldErrors.name}
                  </span>
                )}
              </div>

              <div className="form-item">
                <label htmlFor="sku">Mã tồn kho (SKU)</label>
                <input
                  type="text"
                  id="sku"
                  name="sku"
                  onChange={handleChange}
                  value={formData.sku}
                  placeholder="VD: PHON-001"
                />
                {fieldErrors.sku && (
                  <span
                    className="field-error field-error-sku"
                    data-testid="field-error-sku"
                  >
                    {fieldErrors.sku}
                  </span>
                )}
              </div>

              <div className="form-item">
                <label htmlFor="category">Danh mục</label>
                <select
                  name="category"
                  id="category"
                  onChange={handleChange}
                  value={formData.category}
                >
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <span
                    className="field-error field-error-category"
                    data-testid="field-error-category"
                  >
                    {fieldErrors.category}
                  </span>
                )}
              </div>

              <div className="form-item">
                <label htmlFor="price">Giá</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  onChange={handleChange}
                  value={formData.price}
                  placeholder="VD: 1290000"
                />
                {fieldErrors.price && (
                  <span
                    className="field-error field-error-price"
                    data-testid="field-error-price"
                  >
                    {fieldErrors.price}
                  </span>
                )}
              </div>

              <div className="form-item">
                <label htmlFor="stock">Tồn kho</label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  onChange={handleChange}
                  value={formData.stock}
                  placeholder="VD: 10"
                />
                {fieldErrors.stock && (
                  <span
                    className="field-error field-error-stock"
                    data-testid="field-error-stock"
                  >
                    {fieldErrors.stock}
                  </span>
                )}
              </div>

              <div className="form-item">
                <label htmlFor="status">Trạng thái</label>
                <select
                  id="status"
                  name="status"
                  onChange={handleChange}
                  value={formData.status}
                >
                  <option value="active">Đang kinh doanh</option>
                  <option value="inactive">Ngừng kinh doanh</option>
                </select>
              </div>

              <div className="btn-block">
                <button
                  type="button"
                  className="edit-btn"
                  onClick={onClose}
                  disabled={isSubmitting}
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  className="add-btn submit-button"
                  data-testid="submit-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Đang lưu...' : isEdit ? 'Cập nhật' : 'Lưu'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
