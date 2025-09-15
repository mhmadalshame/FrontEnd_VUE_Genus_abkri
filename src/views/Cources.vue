<template>
  <div class="home">
    <h1 class="title">Top Courses</h1>

    <!-- حقل البحث -->
    <div class="search-bar">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search for a course titled..."
        @keyup.enter="onSearch"
      />
      <button @click="onSearch">Search</button>
    </div>

    <!-- رسالة في حال لا توجد كورسات مطابقة -->
    <div v-if="filteredCourses.length === 0" class="no-courses">
     There are no courses matching your search.
    </div>

    <div class="courses-grid">
      <div
        v-for="course in filteredCourses"
        :key="course.id"
        class="course-card"
      >
        <div class="card-header">
          <h2 class="course-title">{{ course.title }}</h2>
          <span class="course-category">{{ course.category }}</span>
        </div>

        <div class="card-body">
          <p class="course-description">
            {{ course.description.slice(0, 100) }}...
          </p>

          <!-- حالة الدفع -->
          <div class="course-type" :class="course.is_paid ? 'paid' : 'free'">
         {{ course.is_paid ? 'Paid 💰' : 'Free 🆓' }}
          </div>
        </div>

        <div class="card-footer">
          <router-link :to="`/courses/${course.id}`" class="view-link">
            عرض الكورس
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../services/api';

const courses = ref([]);
const allCourses = ref([]);
const searchQuery = ref('');

const fetchCourses = async () => {
  const res = await api.get('/api/courses');
  courses.value = res.data;
  allCourses.value = res.data;
};

const onSearch = () => {
  const query = searchQuery.value.trim().toLowerCase();
  if (query === '') {
    courses.value = allCourses.value;
  } else {
    courses.value = allCourses.value.filter(course =>
      course.title.toLowerCase().includes(query)
    );
  }
};

const filteredCourses = computed(() => courses.value);

onMounted(fetchCourses);
</script>

<style scoped>
.home {
  padding: 30px 20px;
  background-color: #f8f9fa;
  min-height: 100vh;
  box-sizing: border-box;
}

.title {
  font-size: 26px;
  font-weight: bold;
  margin-bottom: 20px;
  text-align: center;
}

/* حقل البحث */
.search-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 25px;
  gap: 10px;
}

.search-bar input {
  padding: 10px 14px;
  font-size: 15px;
  width: 300px;
  border: 1px solid #ccc;
  border-radius: 25px;
  outline: none;
  transition: border-color 0.3s ease;
}

.search-bar input:focus {
  border-color: #0d6efd;
  box-shadow: 0 0 5px rgba(13, 110, 253, 0.5);
}

.search-bar button {
  padding: 10px 20px;
  background-color: #0d6efd;
  border: none;
  border-radius: 25px;
  color: white;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s ease;
}

.search-bar button:hover {
  background-color: #084ecf;
}

.no-courses {
  text-align: center;
  font-size: 17px;
  color: #888;
  margin-bottom: 20px;
}

.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 25px;
}

.course-card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.2s ease;
  padding: 20px;
}

.course-card:hover {
  transform: translateY(-5px);
}

.card-header {
  margin-bottom: 12px;
}

.course-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.course-category {
  font-size: 13px;
  color: #6c757d;
  background-color: #e9ecef;
  padding: 4px 10px;
  border-radius: 20px;
  display: inline-block;
  margin-top: 6px;
}

.card-body {
  margin: 10px 0;
}

.course-description {
  font-size: 14px;
  color: #555;
  line-height: 1.4;
}

/* تنسيق حالة الدفع */
.course-type {
  font-size: 13px;
  font-weight: bold;
  padding: 6px 12px;
  border-radius: 20px;
  display: inline-block;
  margin-top: 10px;
}

.course-type.paid {
  background-color: #ffe5b4;
  color: #a15c00;
}

.course-type.free {
  background-color: #d4edda;
  color: #155724;
}

.card-footer {
  text-align: right;
  margin-top: 15px;
}

.view-link {
  color: #007bff;
  font-weight: 500;
  text-decoration: none;
}

.view-link:hover {
  text-decoration: underline;
}
</style>
