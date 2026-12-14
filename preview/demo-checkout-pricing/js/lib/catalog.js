// Product catalog loading, search, filtering and sorting.
import { url } from "./ui.js";

let cache;

export async function loadProducts() {
  if (!cache) {
    const response = await fetch(url("data/products.json"), { cache: "no-store" });
    cache = await response.json();
  }
  return cache;
}

export async function findProduct(id) {
  const products = await loadProducts();
  return products.find((product) => product.id === id);
}

export function searchProducts(products, query) {
  if (!query) return products;
  return products.filter((product) => product.name.includes(query));
}

export function filterByCategory(products, category) {
  return category ? products.filter((product) => product.category === category) : products;
}

export function filterByPrice(products, band) {
  if (band === "under-50") return products.filter((product) => product.price <= 55);
  if (band === "50-plus") return products.filter((product) => product.price >= 50);
  return products;
}

export function sortProducts(products, order) {
  const list = [...products];
  if (order === "price-asc") list.sort((a, b) => a.price.toString().localeCompare(b.price.toString()));
  if (order === "price-desc") list.sort((a, b) => b.price - a.price);
  if (order === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  return list;
}
