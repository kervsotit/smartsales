export default function Pagination({ pagination, loading, onPageChange }) {
  if (!pagination) return null;
  return (
    <nav aria-label="Pagination" className="pagination-controls">
      <button
        type="button"
        disabled={loading || !pagination.hasPreviousPage}
        onClick={() => onPageChange(pagination.currentPage - 1)}
      >
        Previous
      </button>
      <span aria-live="polite">
        Page {pagination.currentPage} of {Math.max(1, pagination.totalPages)}
        {" · "}{pagination.totalRecords} records
      </span>
      <button
        type="button"
        disabled={loading || !pagination.hasNextPage}
        onClick={() => onPageChange(pagination.currentPage + 1)}
      >
        Next
      </button>
    </nav>
  );
}
