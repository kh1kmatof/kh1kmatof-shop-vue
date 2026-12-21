<div align="center">

  <!-- Animatsiyali sarlavha (Typing SVG) -->
  <a href="https://kh1kmatof-shop-vue.vercel.app/">
    <img src="https://readme-typing-svg.demolab.com?font=Roboto&weight=700&size=32&duration=3000&pause=1000&color=000899&center=true&vCenter=true&width=600&lines=kh1kmatof+market+%F0%9F%9B%8D%EF%B8%8F;Vue+3+%2B+Vite+%2B+Pinia+E-Commerce;Uzbek+%26+Russian+(UZ+%2F+RU)" alt="kh1kmatof market" />
  </a>

  <p align="center">
    A modern, fully responsive e-commerce marketplace inspired by Uzum Market, built with <b>Vue 3</b>, <b>Vite</b>, <b>Pinia</b>, <b>Vue Router</b>, and <b>vue-i18n</b>.
  </p>

  <!-- Texnologiya badgelari -->
  <p align="center">
    <img src="https://img.shields.io/badge/Vue.js-3.5-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white" alt="Vue 3" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Pinia-4-FFD859?style=for-the-badge&logo=pinia&logoColor=black" alt="Pinia" />
    <img src="https://img.shields.io/badge/i18n-UZ%20%7C%20RU-000899?style=for-the-badge" alt="i18n" />
  </p>

  <!-- Live Demo havolasi -->
  <p align="center">
    <a href="https://kh1kmatof-shop-vue.vercel.app/" target="_blank">
      <img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
  </p>

</div>

---

## ✨ Key Features

- **🌍 Multi-language Support (`UZ` / `RU`)** — Full localization across all pages, modals, dates, and error messages using `vue-i18n`.
- **🔍 Live Search with 300ms Debounce** — Optimized real-time product search powered by the DummyJSON API.
- **🎠 Infinite Swipe Sliders** — Smooth touch/mouse draggable infinite image sliders on both the Hero banner, `ProductCard`, and `ProductView` gallery.
- **🗂️ Category & Price Filtering** — Sticky sidebar with category switching and a dual-thumb price range slider (plus horizontal scroll chips on mobile).
- **❤️ Persistent Favourites & Shopping Cart** — Synchronized with `localStorage`, checkbox selection, numeric quantity input, and strict **stock limits** (`availableStock = initialStock - purchasedCount`).
- **📦 Orders & User Reviews** — Checkout flow saves orders to `/orders`, where users can rate purchased items with stars and leave reviews that appear directly on the product page.
- **👤 Profile / Cabinet (`/profile`)** — Manage user details, delivery city, pickup points, FAQ, language settings, and review history.
- **📱 Fully Responsive Design** — Adapted for Desktop, Laptop, Tablet, and Mobile (`768px` & `480px`) with a fixed mobile/tablet **Bottom Navigation Bar**.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **Vue 3** (`<script setup>`) | UI Framework (Composition API) |
| **Vite** | Build tool & dev server |
| **Pinia** | State management (`products`, `favourites`, `basket`, `orders`, `user`) |
| **Vue Router** | Client-side routing + 404 redirect to `/` |
| **vue-i18n** | Uzbek & Russian internationalization |
| **DummyJSON API** | Product catalog, categories & search |

---

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone [https://github.com/kh1kmatof/kh1kmatof-shop-vue.git](https://github.com/kh1kmatof/kh1kmatof-shop-vue.git)
   cd kh1kmatof-shop-vue
