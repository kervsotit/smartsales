import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createProduct, getProducts } from "../services/api";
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
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    stock_quantity: "",
  });

  async function handleAddProduct(event) {
    event.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const skuBase =
        form.name
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 38) || "ITEM";
      const product = await createProduct({
        sku: `${skuBase}-${Date.now().toString(36).toUpperCase()}`,
        name: form.name.trim(),
        category: form.category.trim() || null,
        price: Number(form.price),
        stock_quantity: Number(form.stock_quantity),
      });
      setItems((current) =>
        [...current, product].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setForm({ name: "", category: "", price: "", stock_quantity: "" });
      setIsAddOpen(false);
    } catch (err) {
      setFormError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  }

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
        <button
          className="product-add-button"
          onClick={() => {
            setFormError("");
            setIsAddOpen(true);
          }}
        >
          Add product
        </button>
        <Link className="product-cashier-link" to="/admin/cashier">
          Open cashier
        </Link>
        <div className="product_header-title">
          <h1>Products</h1>
          <p>Catalog, stock, and year-to-date sales.</p>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      {isAddOpen && (
        <div
          className="product-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving)
              setIsAddOpen(false);
          }}
        >
          <section
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-title"
          >
            <h2 id="add-product-title">Add product</h2>
            <p className="product-modal-subtitle">
              New items appear at the top of the catalog.
            </p>
            <form onSubmit={handleAddProduct}>
              <label>
                Product name
                <input
                  autoFocus
                  required
                  maxLength={255}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label>
                Category
                <input
                  maxLength={100}
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                />
              </label>
              <div className="product-modal-row">
                <label>
                  Price
                  <input
                    required
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </label>
                <label>
                  Stock
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock_quantity}
                    onChange={(e) =>
                      setForm({ ...form, stock_quantity: e.target.value })
                    }
                  />
                </label>
              </div>
              {formError && (
                <p className="product-modal-error" role="alert">
                  {formError}
                </p>
              )}
              <div className="product-modal-actions">
                <button
                  className="product-modal-save"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save product"}
                </button>
                <button
                  className="product-modal-cancel"
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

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
