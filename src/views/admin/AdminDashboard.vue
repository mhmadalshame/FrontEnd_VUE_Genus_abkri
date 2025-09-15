<template>
  <div class="admin-dashboard">
    <h1>
    Administrator Dashboard
    </h1>

    <div class="stats">
      <p>👥 Numbers of Users {{ users.length }}</p>
      <p>🎓 Students: {{ countByType('student') }}</p>
      <p>🧑‍🏫 Teachers: {{ countByType('teacher') }}</p>
      <p>🛡️ Admin: {{ countByType('admin') }}</p>
    </div>

    <!-- 🔍 البحث + الفلترة -->
    <div class="filters">
      <input
        v-model="searchEmail"
        type="text"
       placeholder="Search by email"
        class="search-input"
      />
<button
  :class="{ active: filterType === '' }"
  @click="filterType = ''"
>Show all</button>

<button
  :class="{ active: filterType === 'student' }"
  @click="filterType = 'student'"
>Only Students</button>

<button
  :class="{ active: filterType === 'teacher' }"
  @click="filterType = 'teacher'"
>Only Teachers</button>
    </div>

    <table class="users-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Name</th>
          <th>Email</th>
          <th>Phone</th>
          <th>Type</th>
         <th>Procedures</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(user, index) in filteredUsers"
          :key="user.id"
        >
          <td>{{ index + 1 }}</td>
          <td>{{ user.name }}</td>
          <td>{{ user.email }}</td>
          <td>{{ user.phone || '---' }}</td>
          <td>
            <select v-model="user.type" @change="updateUser(user)">
              <option value="student">student</option>
              <option value="teacher">teacher</option>
            </select>
          </td>
          <td>
            <button style="background-color: red;color: #fff;" @click="deleteUser(user.id)">🗑️ Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { onMounted, ref, computed } from 'vue';
import api from '../../services/api';
import Swal from 'sweetalert2';

const users = ref([]);
const filterType = ref('');
const searchEmail = ref(''); // 🆕

const fetchUsers = async () => {
  try {
    const res = await api.get('/api/admin/users');
    users.value = res.data;
  } catch (err) {
    console.error(err);
  }
};

const deleteUser = async (id) => {
  const confirm = await Swal.fire({
  title: 'Are you sure?',
text: 'The user will be permanently deleted!',
icon: 'warning',
showCancelButton: true,
confirmButtonText: 'Yes, delete!',
cancelButtonText: 'Cancel',
  });

  if (confirm.isConfirmed) {
    try {
      await api.delete(`/api/admin/users/${id}`);
    users.value = users.value.filter(u => u.id !== id);
Swal.fire('Deleted', 'User was successfully deleted.', 'success');
} catch (err) {
Swal.fire('Error', 'An error occurred while deleting.', 'error');
}
}
};

const updateUser = async (user) => {
try {
await api.put(`/api/admin/users/${user.id}`, {
name: user.name,
email: user.email,
phone: user.phone,
type: user.type,
});
Swal.fire('Updated', 'User type updated.', 'success');
} catch (err) {
Swal.fire('Error', 'Failed to update user data.', 'error');
}
};

const countByType = (type) => {
  return users.value.filter(u => u.type === type).length;
};

// 🧠 فلترة حسب النوع والبريد
const filteredUsers = computed(() => {
  return users.value.filter(u =>
    u.type !== 'admin' &&
    (filterType.value === '' || u.type === filterType.value) &&
    u.email.toLowerCase().includes(searchEmail.value.toLowerCase())
  );
});

onMounted(fetchUsers);
</script>

<style scoped>
.admin-dashboard {
  max-width: 900px;
  margin: auto;
  padding: 20px;
  direction: ltr;
  font-family: Arial;
}
.stats p {
  font-size: 16px;
  margin-bottom: 5px;
}
.filters {
  margin-bottom: 10px;
}
.filters button {
  margin-left: 10px;
  padding: 6px 12px;
  cursor: pointer;
}
.search-input {
  padding: 6px;
  margin-left: 10px;
  width: 250px;
  border-radius: 4px;
  border: 1px solid #ccc;
}
.users-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
}
.users-table th,
.users-table td {
  border: 1px solid #ddd;
  padding: 10px;
  text-align: center;
}
.users-table select {
  padding: 5px;
}
.filters button {
  margin-left: 10px;
  padding: 6px 12px;
  cursor: pointer;
  background-color: #f0f0f0;
  color: #333;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.filters button.active {
  background-color: #007bff;
  color: white;
  font-weight: bold;
}

</style>
