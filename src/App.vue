<script setup>
import Nav from './components/Nav.vue'
import Footer from './components/Footer.vue'
import BottomNav from './components/BottomNav.vue'
</script>

<template>
  <div class="app_shell">
    <Nav />
    <div class="app_main">
      <RouterView />
    </div>
    <Footer />
    <BottomNav />
  </div>
</template>

<style scoped>
.app_shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app_main {
  flex: 1;
}
</style>
