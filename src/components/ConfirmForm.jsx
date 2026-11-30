export function ConfirmForm({ product, loading, onCancel, onConfirm }) {
  if (!product) return null;

  return (
    <div className="layout">
      <div className="form-confirm confirm-dialog" data-testid="confirm-dialog">
        <div className="form-header">
          <h2>Xoá sản phẩm</h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onCancel}
            disabled={loading}
            aria-label="Đóng"
          >
            &#10540;
          </button>
        </div>
        <div className="form-content">
          <p>
            Bạn có chắc chắn muốn xoá sản phẩm <strong>{product.name}</strong>?
          </p>
          <div className="btn-block">
            <button
              type="button"
              className="edit-btn confirm-no"
              data-testid="confirm-no"
              onClick={onCancel}
              disabled={loading}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="add-btn confirm-yes"
              data-testid="confirm-yes"
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? 'Đang xoá...' : 'Đồng ý'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
