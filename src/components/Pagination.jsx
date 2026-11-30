export function Pagination({ page, total, limit = 12, onPageChange }) {
  if (!total || total <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="pagination" data-testid="pagination">
      <button
        type="button"
        className="page-btn page-prev"
        data-testid="page-prev"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Trước
      </button>

      <span className="page-current" data-testid="page-current">
        {page} / {totalPages}
      </span>

      <button
        type="button"
        className="page-btn page-next"
        data-testid="page-next"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Sau
      </button>
    </div>
  );
}
