import { categoryNames as defaultCategoryNames } from '../data/sample';
import ProductRow from './ProductRow';

export default function ProductTable({
  products = [],
  categoryNames = defaultCategoryNames,
  onEdit,
  onDelete,
}) {
  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              categoryName={categoryNames[product.category] ?? product.category}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
