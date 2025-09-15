<template>
<div class="register-container">
<h2 class="register-title">Register a new account</h2>

<form @submit.prevent="handleRegister" class="register-form">
<input v-model="form.name" placeholder="Full Name" class="input" />
<input v-model="form.email" type="email" placeholder="Email" class="input" />
<input v-model="form.phone" placeholder="Phone Number" class="input" />
<input v-model="form.password" type="password" placeholder="Password" class="input" />

<select v-model="form.type" class="select-input">
<option disabled value="">Select User Type</option>
<option value="student">Student</option>
<option value="teacher">Teacher</option>
</select>

<!-- Field of Interest -->
<select v-model="form.interest_field" class="select-input">
<option disabled value="">Select Field of Interest</option>
<option value="science">Scientific</option>
<option value="programming">Programming</option>
<option value="art">Artistic</option>
<option value="cooking">Cooking</option>
<option value="sports">Sports</option>
<option value="farming">Agriculture</option>
</select>

<button type="submit" class="btn">Register</button>

</form>

<router-link to="/login" class="login-link">Already have an account? Log in</router-link>

</div>
</template>

<script setup>
import { reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';
import Swal from 'sweetalert2';


const auth = useAuthStore();
const router = useRouter();

const form = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
  type: '',
  interest_field: '',
});

const handleRegister = async () => {
  await auth.register(form);

 if (auth.user) {
Swal.fire({
title: 'Result',
text: 'Login Successful',
icon: 'success',
confirmButtonText: 'OK'
});
if (auth.user.type === 'admin') {
router.push('/admin/dashboard');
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
.register-container {
  max-width: 450px;
  margin: 80px auto;
  padding: 2.5rem;
  background: linear-gradient(145deg, #1f2937, #2c3e50);
  border: #1e6dc9 solid 5px;

  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.15);
  text-align: center;
  color: #fff;
}

.register-title {
  font-size: 2.1rem;
  font-weight: 700;
  margin-bottom: 1.5rem;
  color: #ffffff;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}

.input {
  width: 90%;
  padding: 14px;
  font-size: 1rem;
  background-color: #f9fafb;
  color: #1f2937;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  transition: all 0.3s ease;
}


.input:focus {
  background-color: #fff;
  border-color: #2563eb;
  outline: none;
  box-shadow: 0 0 6px rgba(37, 99, 235, 0.2);
}

.select-input {
  width: 96%;
  padding: 14px;
  font-size: 1rem;
  background-color: #f9fafb;
  color: #1f2937;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  transition: all 0.3s ease;
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3Csvg viewBox='0 0 20 20' fill='gray' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5.23 7.21a.75.75 0 011.06.02L10 11.292l3.71-4.06a.75.75 0 011.08 1.04l-4.25 4.65a.75.75 0 01-1.08 0l-4.25-4.65a.75.75 0 01.02-1.06z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  background-size: 1rem;
}

.btn {
  background-color: #2563eb;
  color: #fff;
  padding: 12px;
  font-size: 1.1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  width: 40%;
  margin: auto;
  margin-bottom: 10px;
  transition: background-color 0.3s ease;
}

.btn:hover {
  background-color: #1d4ed8;
}

.error-msg {
  color: #f87171;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.login-link {
  margin-top: 1.5rem;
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
