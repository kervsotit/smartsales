import React from "react";
import Buttons from "../components/ui/Buttons";
import { useState } from "react";
import "./design.css";

export function Modal() {
  return (
    <div id="product-modal">
      <h1>Products</h1>
      <form></form>
    </div>
  );
}

export default function Products() {
  const [items, setitems] = useState([
    {
      id: 1,
      product: "beans",
      category: "coffee",
      price: 100,
      stock: 36,
      status: "instock",
      unitsYTD: 1234,
      revenueYTD: 123400,
    },
    {
      id: 2,
      product: "espresso roast",
      category: "coffee",
      price: 18.5,
      stock: 42,
      status: "instock",
      unitsYTD: 860,
      revenueYTD: 15910,
    },
    {
      id: 3,
      product: "house blend",
      category: "coffee",
      price: 16,
      stock: 8,
      status: "lowstock",
      unitsYTD: 1120,
      revenueYTD: 17920,
    },
    {
      id: 4,
      product: "green tea",
      category: "tea",
      price: 12,
      stock: 27,
      status: "instock",
      unitsYTD: 540,
      revenueYTD: 6480,
    },
    {
      id: 5,
      product: "earl grey tea",
      category: "tea",
      price: 14.5,
      stock: 6,
      status: "lowstock",
      unitsYTD: 390,
      revenueYTD: 5655,
    },
    {
      id: 6,
      product: "dark chocolate bar",
      category: "snacks",
      price: 5.25,
      stock: 64,
      status: "instock",
      unitsYTD: 1480,
      revenueYTD: 7770,
    },
    {
      id: 7,
      product: "almond biscotti",
      category: "snacks",
      price: 7,
      stock: 0,
      status: "outofstock",
      unitsYTD: 315,
      revenueYTD: 2205,
    },
    {
      id: 8,
      product: "ceramic mug",
      category: "accessories",
      price: 22,
      stock: 19,
      status: "instock",
      unitsYTD: 275,
      revenueYTD: 6050,
    },
    {
      id: 9,
      product: "cold brew concentrate",
      category: "coffee",
      price: 13.75,
      stock: 4,
      status: "lowstock",
      unitsYTD: 610,
      revenueYTD: 8387.5,
    },
    {
      id: 10,
      product: "honey sticks",
      category: "sweeteners",
      price: 8.5,
      stock: 0,
      status: "outofstock",
      unitsYTD: 720,
      revenueYTD: 6120,
    },
    ,
    {
      id: 11,
      product: "honey sticks",
      category: "sweeteners",
      price: 8.5,
      stock: 0,
      status: "outofstock",
      unitsYTD: 720,
      revenueYTD: 6120,
    },
  ]);

  const product_count = items.length;
  const lowstock = items.filter((items) => items.status === "lowstock").length;
  const instock = items.filter((items) => items.status === "instock").length;
  const outofstock = items.filter(
    (items) => items.status === "outofstock",
  ).length;

  return (
    <div className="product">
      <div className="product_header">
        <div className="product_header-title">
          <h1>Products</h1>
          <p>Catalog, stock, and year-to-date sales.</p>
        </div>

        <div className="add-product">
          <Buttons className='add-btn' text='Add Button' color='#2563EB'/>
        </div>
      </div>

      <div className="product_table">
        <table>
          <thead>
            <tr>
              <td colSpan={7} className="product-summary">
                <div className="product-summary-items">
                  <strong>Products {product_count}</strong>
                  <strong>Low stock {lowstock}</strong>
                  <strong>In stock {instock}</strong>
                  <strong>Out of stock {outofstock}</strong>
                </div>
              </td>
            </tr>

            <colgroup>
              <col style={{ width: "25%" }} />
              <col style={{ width: "16%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "6%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "15%" }} />
              <col style={{ width: "18%" }} />
            </colgroup>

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
            {items.map((item) => (
              <tr key={item.id}>
                <td className="product-name">{item.product}</td>
                <td>{item.category}</td>
                <td className="number">PHP {item.price}</td>
                <td className="number">{item.stock}</td>
                <td>
                  <p
                    className={
                      item.status == "instock"
                        ? "green-status item-status"
                        : "red-status item-status"
                    }
                  >
                    {item.status}
                  </p>
                </td>
                <td className="number">{item.unitsYTD}</td>
                <td className="number">{item.revenueYTD}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
