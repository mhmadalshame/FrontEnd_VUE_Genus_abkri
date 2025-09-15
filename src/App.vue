<template>
  <div class="layout">
    <!-- Navbar -->
    <header class="navbar">
      <div class="container">
        <router-link to="/" class="logo">Genius Pro</router-link>
        <nav class="nav-links">
          <router-link to="/">Home</router-link>
          <router-link to="/Course">Courses</router-link>
          <router-link to="/profile">Profile</router-link>
          <router-link to="/login">Login</router-link>
          <router-link to="/register">SignUp</router-link>

        </nav>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <router-view />
    </main>

    <!-- Footer -->
    <footer class="footer">
      &copy; 2025 Genius Pro. All rights reserved.
    </footer>
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  font-family: 'Arial', sans-serif;
}

.navbar {
  background-color: #2c3e50;
  padding: 15px 0;
  color: white;
}

.container {
  width: 90%;
  max-width: 1200px;
  margin: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.8rem;
  font-weight: bold;
  color: white;
  text-decoration: none;
}

.nav-links a {
  color: white;
  margin-left: 20px;
  text-decoration: none;
  transition: color 0.3s ease;
}

.nav-links a:hover {
  color: #f39c12;
}

.main-content {
  flex-grow: 1;
  padding: 30px 20px;
  background-color: #f4f4f4;
}

.footer {
  text-align: center;
  padding: 15px 0;
  background-color: #2c3e50;
  color: white;
}
</style>