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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      setLoading(true);
      setError("");

      try {
        const firstPage = await getProducts(1, controller.signal);
        const allProducts = Array.isArray(firstPage.data)
          ? [...firstPage.data]
          : [];

        for (
          let currentPage = 2;
          currentPage <= (firstPage.last_page || 1);
          currentPage += 1
        ) {
          const result = await getProducts(currentPage, controller.signal);
          if (Array.isArray(result.data)) allProducts.push(...result.data);
        }

        if (controller.signal.aborted) return;

        setItems(allProducts);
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
  }, []);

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
        <Link className="product-cashier-link" to="/admin/cashier">
          Open cashier
        </Link>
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
                  <strong>Products {items.length}</strong>
                  <strong>Low stock {lowStock}</strong>
                  <strong>In stock {inStock}</strong>
                  <strong>Out of stock {outOfStock}</strong>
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

                    <td className="number">{item.units_ytd ?? 0}</td>

                    <td className="number">
                      {formatPrice(item.revenue_ytd ?? 0)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
