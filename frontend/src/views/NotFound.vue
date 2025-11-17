<template>
  <div class="not-found">
    <h1>404</h1>
    <p>Halaman tidak ditemukan</p>
    <router-link to="/dashboard" class="btn btn-primary">
      Kembali ke Dashboard
    </router-link>
  </div>
</template>

<style scoped>
.not-found {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.not-found h1 {
  font-size: 120px;
  color: #4CAF50;
  margin: 0;
}

.not-found p {
  font-size: 24px;
  color: #666;
  margin: 20px 0 30px;
}
</style>
