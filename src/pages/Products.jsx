import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProducts } from "../services/api";
import "./design.css";

function getStatus(item) {
  if (!item.is_active) return "Inactive";
  if (item.stock_quantity === 0) return "Out of stock";
  if (item.stock_quantity <= item.reorder_level) return "Low stock";
  return "In stock";
}

function formatPrice(price) {
  return `PHP ${Number(price).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export default function Products() {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const result = await getProducts(page, controller.signal);

        if (controller.signal.aborted) return;

        setItems(result.data);
        setTotal(result.total);
        setLastPage(result.last_page);
      } catch (err) {
        if (controller.signal.aborted) return;

        setItems([]);
        setError(err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => controller.abort();
  }, [page]);

  const lowStock = items.filter(
    (item) => getStatus(item) === "Low stock",
  ).length;

  const inStock = items.filter((item) => getStatus(item) === "In stock").length;

  const outOfStock = items.filter(
    (item) => getStatus(item) === "Out of stock",
  ).length;

  return (
    <div className="product">
      <div className="product_header">
        <Link className="product-cashier-link" to="/admin/cashier">Open cashier</Link>
        <div className="product_header-title">
          <h1>Products</h1>
          <p>Catalog, stock, and year-to-date sales.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="product_table">
        <table>
          <colgroup>
            <col style={{ width: "25%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "6%" }} />
            <col style={{ width: "10%" }} />
            <col style={{ width: "15%" }} />
            <col style={{ width: "18%" }} />
          </colgroup>

          <thead>
            <tr>
              <td colSpan={7} className="product-summary">
                <div className="product-summary-items">
                  <strong>Products {total}</strong>
                  <strong>Low stock (page) {lowStock}</strong>
                  <strong>In stock (page) {inStock}</strong>
                  <strong>Out of stock (page) {outOfStock}</strong>
                </div>
              </td>
            </tr>

            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Units YTD</th>
              <th>Revenue YTD</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7}>Loading products...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7}>No products found.</td>
              </tr>
            ) : (
              items.map((item) => {
                const status = getStatus(item);

                return (
                  <tr key={item.id}>
                    <td className="product-name">{item.name}</td>

                    <td>{item.category || "Uncategorized"}</td>

                    <td className="number">{formatPrice(item.price)}</td>

                    <td className="number">{item.stock_quantity}</td>

                    <td>
                      <p
                        className={`item-status ${
                          status === "In stock" ? "green-status" : "red-status"
                        }`}
                      >
                        {status}
                      </p>
                    </td>

                    <td className="number">
                      {item.units_ytd == null ? "—" : item.units_ytd}
                    </td>

                    <td className="number">
                      {item.revenue_ytd == null
                        ? "—"
                        : formatPrice(item.revenue_ytd)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: "12px",
          marginTop: "16px",
        }}
      >
        <span>
          Page {page} of {lastPage}
        </span>

        <button
          disabled={page === 1 || loading}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>

        <button
          disabled={page >= lastPage || loading}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}


