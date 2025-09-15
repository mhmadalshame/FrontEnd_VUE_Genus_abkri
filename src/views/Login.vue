<template>
<div class="login-container">
<h2 class="login-title">Login</h2>

<form @submit.prevent="handleLogin" class="login-form">
<div class="form-group">
<input
v-model="form.email"
type="email"
placeholder="Email"
class="input"
/>
</div>
<div class="form-group">
<input
v-model="form.password"
type="password"
placeholder="Password"
class="input"
/>
</div>
<button type="submit" class="btn">Login</button>

</form>

<router-link to="/register" class="login-link">
Don't have an account? <span>Register now</span>
</router-link>
</div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import Swal from 'sweetalert2';


const router = useRouter();
const auth = useAuthStore();

const form = reactive({
  email: '',
  password: '',
});

const handleLogin = async () => {
  await auth.login(form);

  if (auth.user) {
    // alert('تم تسجيل الدخول بنجاح');

    Swal.fire({
title: 'Result',
text: 'Login Successful',
icon: 'success',
confirmButtonText: 'OK'
});
if (auth.user.type === 'admin') {
router.push('/admin');
} else if (auth.user.type === 'teacher') {
router.push('/teacher');
} else {
router.push('/');
}
} else if (auth.error) {

Swal.fire({
title: 'Result',
text: auth.error,
icon: 'error',
confirmButtonText: 'OK'
});
  }
};
</script>

<style scoped>
.login-container {
  max-width: 380px;
  margin: 100px auto;
  padding: 2.5rem;
  border: #1e6dc9 solid 5px;
  background: linear-gradient(145deg, #1f2937, #2c3e50);
  border-radius: 15px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
  text-align: center;
  color: #fff;
}

.login-title {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 2rem;
  color: #ffffff;
}

.input {
  width: 90%;
  padding: 14px;
  margin-bottom: 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  background-color: #f0f4f8;
  color: #111827;
  transition: all 0.3s ease;
}
.input:focus {
  background-color: #ffffff;
  outline: none;
  box-shadow: 0 0 0 2px #2563eb;
}

.btn {
  background-color: #2563eb;
  color: white;
  padding: 12px 0;
  font-size: 1.125rem;
  border-radius: 8px;
  width: 40%;
  margin: auto;
  border: none;
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.btn:hover {
  background-color: #1d4ed8;
}

.error-message {
  color: #f87171;
  font-size: 0.9rem;
  margin-top: 1rem;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.form-group {
  text-align: left;
}

.login-link {
  margin-top: 1.5rem;
  display: inline-block;
  font-size: 0.95rem;
  color: #93c5fd;
  text-decoration: none;
  transition: color 0.3s;
}
.login-link:hover {
  color: #bfdbfe;
  text-decoration: underline;
}
</style>
