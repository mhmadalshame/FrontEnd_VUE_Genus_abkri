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

    <!-- التبويبات -->
    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        :class="['tab-button', { active: currentTab === tab.value }]"
        @click="currentTab = tab.value"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- رسالة في حال لا توجد كورسات مطابقة -->
    <div
      v-if="authStore.user?.type === 'student' && filteredCourses.length === 0"
      class="no-courses"
    >
    There are no courses in your area of ​​interest at this time.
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

          <!-- هل الدورة مدفوعة أم مجانية -->
          <div class="course-type" :class="course.is_paid ? 'paid' : 'free'">
           {{ course.is_paid ? 'Paid 💰' : 'Free 🆓' }}
          </div>

          <div v-if="course.progress" class="course-progress">
            <span :class="['status-badge', course.progress.status]">
              {{ getStatusLabel(course.progress.status) }}
            </span>
            <div class="progress-bar">
              <div
                class="progress-fill"
                :style="{ width: progressPercent(course.progress.status) + '%' }"
              ></div>
            </div>
          </div>
        </div>

        <div class="card-footer">
          <router-link :to="`/courses/${course.id}`" class="view-link">
            View Course
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../services/api';
import { useAuthStore } from '../store/auth';

const courses = ref([]);
const progresses = ref([]);
const currentTab = ref('all');
const authStore = useAuthStore();

const tabs = [
{ label: 'All', value: 'all' },
{ label: 'Watching ⏳', value: 'watching' },
{ label: 'Later 🕓', value: 'later' },
{ label: 'Completed ✅', value: 'completed' },
];

// حالة البحث
const searchQuery = ref('');

// دالة البحث (اختيارية للزر، لكن مع v-model حقل البحث حيشتغل تلقائي)
const onSearch = () => {
  // مجرد تغيير قيمة searchQuery سيعيد حساب filteredCourses تلقائياً
  // في حال حبيت تضيف عمليات إضافية عند البحث تقدر تضيفها هنا
};

const fetchCourses = async () => {
  const res = await api.get('/api/courses');
  courses.value = res.data;
};

const fetchProgress = async () => {
  try {
    const res = await api.get('/api/progress');
    progresses.value = res.data;
  } catch (error) {
    console.error('Error fetching progress:', error);
  }
};

const mergeProgressWithCourses = () => {
  const map = new Map(progresses.value.map(p => [p.course_id, p]));
  courses.value = courses.value.map(course => ({
    ...course,
    progress: map.get(course.id) || null,
  }));
};

const getStatusLabel = (status) => {
  switch (status) {
   case 'watching': return 'Watching';
case 'completed': return 'Completed';
case 'later': return 'Later';
default: return 'Unknown';
  }
};

const progressPercent = (status) => {
  switch (status) {
    case 'watching': return 50;
    case 'completed': return 100;
    case 'later': return 0;
    default: return 0;
  }
};

// فلترة الكورسات حسب المستخدم، التبويب، وكلمة البحث
const filteredCourses = computed(() => {
  if (!authStore.user || authStore.user.type !== 'student') {
    return courses.value.filter(course =>
      course.title.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
  }

  const userInterest = authStore.user.interest_field;
  const matchingCourses = courses.value.filter(course => course.category === userInterest);

  let filtered = currentTab.value === 'all'
    ? matchingCourses
    : matchingCourses.filter(course => course.progress?.status === currentTab.value);

  // فلترة إضافية على العنوان حسب البحث
  if (searchQuery.value.trim() !== '') {
    filtered = filtered.filter(course =>
      course.title.toLowerCase().includes(searchQuery.value.toLowerCase())
    );
  }

  return filtered;
});

onMounted(async () => {
  await fetchCourses();
  if (authStore.user?.type === 'student') {
    await fetchProgress();
    mergeProgressWithCourses();
  }
});
</script>

<style scoped>
.home {
  padding: 30px 20px;
  background-color: #f8f9fa;
}

.title {
  font-size: 26px;
  font-weight: bold;
  margin-bottom: 15px;
  text-align: center;
}

/* حقل البحث */
.search-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  gap: 10px;
}

.search-bar input {
  padding: 8px 12px;
  font-size: 14px;
  width: 250px;
  border: 1px solid #ccc;
  border-radius: 20px;
  outline: none;
  transition: border-color 0.3s ease;
}

.search-bar input:focus {
  border-color: #0d6efd;
}

.search-bar button {
  padding: 8px 16px;
  background-color: #0d6efd;
  border: none;
  border-radius: 20px;
  color: white;
  cursor: pointer;
  font-weight: 600;
  transition: background-color 0.3s ease;
}

.search-bar button:hover {
  background-color: #084ecf;
}

.tabs {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
  gap: 10px;
}

.tab-button {
  padding: 10px 16px;
  background: #e2e6ea;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.3s ease;
}

.tab-button:hover {
  background: #ced4da;
}

.tab-button.active {
  background: #0d6efd;
  color: white;
}

.no-courses {
  text-align: center;
  font-size: 16px;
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
  margin-bottom: 10px;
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
  padding: 3px 8px;
  border-radius: 20px;
  display: inline-block;
  margin-top: 5px;
}

.card-body {
  margin: 10px 0;
}

.course-description {
  font-size: 14px;
  color: #555;
  line-height: 1.4;
}

.course-progress {
  margin-top: 12px;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 13px;
  font-weight: 600;
  display: inline-block;
  margin-bottom: 6px;
}
.status-badge.watching {
  background: #fff3cd;
  color: #856404;
}
.status-badge.completed {
  background: #d4edda;
  color: #155724;
}
.status-badge.later {
  background: #f8d7da;
  color: #721c24;
}

.progress-bar {
  height: 8px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: #0d6efd;
  transition: width 0.4s ease-in-out;
}

.card-footer {
  text-align: right;
  margin-top: 12px;
}

.view-link {
  color: #007bff;
  font-weight: 500;
  text-decoration: none;
}

.view-link:hover {
  text-decoration: underline;
}
.course-type {
  font-size: 13px;
  font-weight: bold;
  padding: 5px 10px;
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
</style>
