import { useEffect, useState } from "react";
import { createSale, getProducts } from "../services/api.js";
import "./cashier.css";

const money = (value) =>
  `PHP ${Number(value || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const categories = [
  "All",
  "Beverages",
  "Snacks",
  "Instant Food",
  "Household",
  "Personal Care",
];

export default function Cashier() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [discount, setDiscount] = useState("0");
  const [payment, setPayment] = useState("cash");
  const [received, setReceived] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      try {
        const first = await getProducts(1, controller.signal);
        let all = first.data || [];
        for (let page = 2; page <= (first.last_page || 1); page += 1) {
          const next = await getProducts(page, controller.signal);
          all = all.concat(next.data || []);
        }
        if (!controller.signal.aborted)
          setProducts(all.filter((item) => item.is_active));
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  const filtered = products.filter((p) => {
    const matchesQuery = `${p.name} ${p.sku || ""}`
      .toLowerCase()
      .includes(query.toLowerCase());
    return (
      matchesQuery &&
      (category === "All" ||
        p.category?.toLowerCase() === category.toLowerCase())
    );
  });
  const subtotal = cart.reduce(
    (sum, row) => sum + Number(row.price) * row.quantity,
    0,
  );
  const discountAmount = Math.min(
    subtotal,
    subtotal * (Math.min(100, Math.max(0, Number(discount) || 0)) / 100),
  );
  const total = Math.max(0, subtotal - discountAmount);
  const change = Math.max(0, (Number(received) || 0) - total);
  const itemCount = cart.reduce((sum, row) => sum + row.quantity, 0);

  function add(product) {
    setError("");
    setNotice("");
    setReceipt(null);
    setCart((current) => {
      const found = current.find((row) => row.id === product.id);
      if ((found?.quantity || 0) >= product.stock_quantity) {
        setError(`Only ${product.stock_quantity} ${product.name} in stock.`);
        return current;
      }
      return found
        ? current.map((row) =>
            row.id === product.id
              ? { ...row, quantity: row.quantity + 1 }
              : row,
          )
        : [...current, { ...product, quantity: 1 }];
    });
  }
  function changeQuantity(id, delta) {
    setCart((current) =>
      current
        .map((row) =>
          row.id === id
            ? {
                ...row,
                quantity: Math.min(row.stock_quantity, row.quantity + delta),
              }
            : row,
        )
        .filter((row) => row.quantity > 0),
    );
  }
  async function checkout() {
    if (!cart.length || paying) return;
    if (Number(discount) > 0) {
      setError(
        "Discounts are not supported by the sales API yet; set discount to 0 to continue.",
      );
      return;
    }
    if (payment === "cash" && Number(received) < total) {
      setError("Cash received must cover the total.");
      return;
    }
    setPaying(true);
    setError("");
    setNotice("");
    try {
      const sale = await createSale({
        payment_method: payment,
        items: cart.map(({ id, quantity }) => ({ product_id: id, quantity })),
      });
      setReceipt(sale);
      setNotice(`Sale ${sale.reference} completed.`);
      setCart([]);
      setDiscount("0");
      setReceived("");
      try {
        const first = await getProducts(1);
        let all = first.data || [];
        for (let page = 2; page <= (first.last_page || 1); page += 1) {
          all = all.concat((await getProducts(page)).data || []);
        }
        setProducts(all.filter((item) => item.is_active));
      } catch {
        setNotice(
          `Sale ${sale.reference} completed. Reload products before starting the next order.`,
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setPaying(false);
    }
  }
  function printReceipt() {
    if (!receipt) {
      setError("Complete a sale before printing a receipt.");
      return;
    }
    window.print();
  }
  function saveOrder() {
    if (!cart.length) {
      setError("Add products before saving an order.");
      return;
    }
    const order = {
      items: cart.map(({ id, name, price, quantity }) => ({
        id,
        name,
        price,
        quantity,
      })),
      subtotal,
      discount: discountAmount,
      total,
      payment,
    };
    const blob = new Blob([JSON.stringify(order, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "smartsales-order.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="cashier-page">
      <section className="cashier-catalog">
        <header className="cashier-heading">
          <div>
            <span className="cashier-eyebrow">POINT OF SALE</span>
            <h1>Cashier</h1>
            <p>
              Process customer transactions, manage orders, calculate totals,
              and record payments quickly and accurately.
            </p>
          </div>
          {error && (
            <div className="cashier-alert" role="alert">
              {error}
            </div>
          )}
          {notice && (
            <div className="cashier-notice" role="status">
              {notice}
            </div>
          )}
        </header>
        <label className="cashier-search">
          <span className="cashier-search-icon" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by name or barcode..."
            aria-label="Search products"
          />
        </label>
        <div className="cashier-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        {loading ? (
          <p>Loading products...</p>
        ) : (
          <div className="cashier-products">
            {filtered.map((p) => (
              <article className="cashier-product" key={p.id}>
                <div className="cashier-product-art">
                  {p.sku || p.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="cashier-product-info">
                  <strong>{p.name}</strong>
                  <span>{p.category || "Uncategorized"}</span>
                  <b>{money(p.price)}</b>
                  <small>{p.stock_quantity} in stock</small>
                </div>
                <button
                  className="cashier-add"
                  aria-label={`Add ${p.name}`}
                  disabled={!p.stock_quantity}
                  onClick={() => add(p)}
                >
                  +
                </button>
              </article>
            ))}
            {!filtered.length && (
              <p className="cashier-empty">No matching products.</p>
            )}
          </div>
        )}
      </section>
      <aside className="cashier-order">
        <div className="cashier-order-head">
          <div>
            <h2>Current Order</h2>
            <span>
              {itemCount} {itemCount === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            className="cashier-link"
            onClick={() => {
              setCart([]);
              setError("");
            }}
          >
            Clear
          </button>
        </div>
        <div className="cashier-cart">
          {cart.map((row) => (
            <div className="cashier-cart-row" key={row.id}>
              <div className="cashier-cart-icon">
                {row.sku || row.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="cashier-cart-detail">
                <strong>{row.name}</strong>
                <span>{money(row.price)} each</span>
                <div className="cashier-qty">
                  <button
                    onClick={() => changeQuantity(row.id, -1)}
                    aria-label={`Decrease ${row.name}`}
                  >
                    -
                  </button>
                  <b>{row.quantity}</b>
                  <button
                    onClick={() => changeQuantity(row.id, 1)}
                    disabled={row.quantity >= row.stock_quantity}
                    aria-label={`Increase ${row.name}`}
                  >
                    +
                  </button>
                </div>
              </div>
              <b>{money(row.price * row.quantity)}</b>
            </div>
          ))}
          {!cart.length && (
            <p className="cashier-empty">
              Your order is empty. Add products to begin.
            </p>
          )}
        </div>
        <div className="cashier-adjust">
          <label htmlFor="cashier-discount">Discount (%)</label>
          <input
            id="cashier-discount"
            type="number"
            min="0"
            max="100"
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
          />
        </div>
        <div className="cashier-totals">
          <div>
            <span>Subtotal</span>
            <b>{money(subtotal)}</b>
          </div>
          <div>
            <span>Discount</span>
            <b>-{money(discountAmount)}</b>
          </div>
          <div className="cashier-total">
            <strong>Total</strong>
            <strong>{money(total)}</strong>
          </div>
        </div>
        <fieldset className="cashier-payment">
          <legend>Payment method</legend>
          {["cash", "gcash", "card"].map((method) => (
            <button
              type="button"
              key={method}
              className={payment === method ? "selected" : ""}
              onClick={() => setPayment(method)}
            >
              {method === "gcash"
                ? "GCash"
                : method[0].toUpperCase() + method.slice(1)}
            </button>
          ))}
        </fieldset>
        {payment === "cash" && (
          <div className="cashier-cash">
            <label htmlFor="cash-received">Cash received</label>
            <input
              id="cash-received"
              type="number"
              min="0"
              step="0.01"
              value={received}
              onChange={(e) => setReceived(e.target.value)}
              placeholder="0.00"
            />
            <span>
              Change <b>{money(change)}</b>
            </span>
          </div>
        )}
        <button
          className="cashier-pay"
          disabled={paying || !cart.length}
          onClick={checkout}
        >
          {paying ? "Processing..." : "PAY NOW"}
        </button>
        <div className="cashier-actions">
          <button onClick={printReceipt}>Print receipt</button>
          <button onClick={saveOrder}>Save order</button>
        </div>
        {receipt && (
          <div className="cashier-receipt">
            <h3>Receipt {receipt.reference}</h3>
            <p>
              {new Date(receipt.created_at || Date.now()).toLocaleString(
                "en-PH",
              )}
            </p>
            {receipt.items?.map((line) => (
              <p key={line.id}>
                {line.product?.name} x {line.quantity} -{" "}
                {money(line.line_total)}
              </p>
            ))}
            <strong>Total: {money(receipt.total)}</strong>
          </div>
        )}
      </aside>
    </div>
  );
}
