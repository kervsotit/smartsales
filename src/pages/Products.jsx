import React from "react";
import Buttons from "../components/ui/Buttons";
import { useState } from "react";
import "./design.css";

export function Modal () {
  return (
    <div id='product-modal'>
      <h1>Products</h1>
      <form>

      </form>
    </div>
  )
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
        <h1>Products</h1>
        <p>Catalog, stock, and year-to-date sales.</p>
      </div>

      <div className="product_table">
        <table style={{ tableLayout: "fixed", width: "100%" }}>
          <thead>
            <strong>
              Products {product_count}, LowStock{lowstock}, InStock{instock},
              OutOfStock{outofstock}
            </strong>
            <tr>
              <th>Products</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>UnitsYTD</th>
              <th>RevenueYTd</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td style={{width: '100px'}}>{item.product}</td>
                <td>{item.category}</td>
                <td>${item.price}</td>
                <td>{item.stock}</td>
                <td>
                  <p className={item.status == 'instock'? 'green-status item-status' : 'red-status item-status'}>{item.status}</p>
                </td>
                <td>{item.unitsYTD}</td>
                <td>{item.revenueYTD}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}