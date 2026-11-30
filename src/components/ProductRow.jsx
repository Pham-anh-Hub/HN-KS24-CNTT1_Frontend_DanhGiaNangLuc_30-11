import { categoryNames as defaultCategoryNames } from '../data/sample';

export default function ProductRow({
  product,
  categoryName,
  onEdit,
  onDelete,
}) {
  const displayCategory =
    categoryName ?? defaultCategoryNames[product.category] ?? product.category;
  const formattedPrice = `${Number(product.price).toLocaleString('vi-VN')} ₫`;
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{displayCategory}</td>
      <td data-label="Giá">{formattedPrice}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? (
          <span className="stock-empty">Tạm hết</span>
        ) : (
          product.stock
        )}
      </td>
      <td data-label="Trạng thái">
        <span
          className={isActive ? 'stock-active' : 'stock-inactive'}
          data-testid="product-status"
        >
          {isActive ? 'Đang kinh doanh' : 'Ngừng kinh doanh'}
        </span>
      </td>
      <td data-label="Thao tác">
        <div className="action-btn">
          <button
            type="button"
            className="edit-btn edit-button"
            data-testid="edit-button"
            onClick={() => onEdit?.(product)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="del-btn delete-button"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
