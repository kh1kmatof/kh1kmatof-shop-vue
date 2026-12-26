<div align="center">

# kh1kmatof vue

A practice e-commerce storefront built with **Vue 3**, **Vite**, and **Pinia** to explore modern client-side SPA architecture.

![Vue 3](https://img.shields.io/badge/Vue_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-FFD859?style=for-the-badge&logo=pinia&logoColor=black)
![i18n](https://img.shields.io/badge/UZ%20%7C%20RU-000899?style=for-the-badge)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://kh1kmatof-shop-vue.vercel.app/)
[![Next.js Version](https://img.shields.io/badge/Next.js_Version-Compare-111827?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://github.com/kh1kmatof/kh1kmatof-shop-next)

</div>

---

## About

Built as a portfolio learning project using the [DummyJSON API](https://dummyjson.com/). It includes product browsing, live search, category & price filtering, persistent cart/favourites (`localStorage`), mock checkout with reviews, and `UZ / RU` localization.

## Vue vs Next.js Version

This store was built twice to compare two ecosystems side by side:

| Aspect | `kh1kmatof-shop-vue` (this repo) | [`kh1kmatof-shop-next`](https://github.com/kh1kmatof/kh1kmatof-shop-next) |
| :--- | :--- | :--- |
| Framework | Vue 3 (`<script setup>`) + Vite | Next.js (App Router) + React |
| Rendering | Client-side SPA | Server Components (SSR) + Client Components |
| Language | JavaScript | TypeScript |
| State | Pinia | Zustand |
| Routing | Vue Router | File-based App Router |

## Run Locally

```bash
git clone [https://github.com/kh1kmatof/kh1kmatof-shop-vue.git](https://github.com/kh1kmatof/kh1kmatof-shop-vue.git)
cd kh1kmatof-shop-vue
npm install
npm run dev
