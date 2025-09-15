<template>
  <div class="page-container" dir="ltr">
    <!-- PAYMENT BANNER -->
    <div v-if="course.is_paid" class="payment-banner">
      <p class="banner-text">This is a paid course. <strong>Please proceed to payment.</strong></p>
      <button @click="openPayment = true" class="btn-primary">Pay Now</button>
    </div>

    <!-- Course Header -->
    <div class="course-header">
      <h1>{{ course.title }}</h1>
      <p>{{ course.description }}</p>
      <span class="category-tag">Category: {{ course.category }}</span>
    </div>

    <!-- Lessons Grid -->
       <h3>Lessons</h3>

    <section class="lessons-grid">
    
      <div v-for="lesson in lessons" :key="lesson.id" class="lesson-card" @click="handleLessonClick(lesson.id)">
        <p>📘 {{ lesson.title }}</p>
      </div>
    </section>

    <!-- Your Progress -->
    <div v-if="authStore.user.type === 'student'" class="progress-section">
      <h2>Your Progress</h2>
      <select v-model="selectedStatus" class="select1">
        <option disabled value="">Select status</option>
        <option value="watching">Watching</option>
        <option value="later">Later</option>
        <option value="completed">Completed</option>
      </select>
      <button @click="handleProgress" class="btn-primary">{{ progress ? 'Update' : 'Save' }}</button>
    </div>

    <!-- Ratings Section -->
    <div class="ratings-section">
      <h2>Reviews & Comments</h2>

      <div v-if="ratings.length === 0" class="no-feedback">No feedback yet.</div>

      <div v-else class="feedback-list">
        <div v-for="rate in ratings" :key="rate.id" class="feedback-card">
          <div class="feedback-header">
            <span class="reviewer">{{ rate.student.name }}</span>
            <div class="stars-display" dir="ltr">
  <span
    v-for="n in 5"
    :key="n"
    class="star"
    :class="{ filled: n <= Number(rate.rating) }"
  >&#9733;</span>
</div>
          </div>
          <p class="comment">{{ rate.comment }}</p>
        </div>
      </div>

      <!-- Submit Feedback -->
      <div v-if="authStore.user.type === 'student'" class="submit-feedback">
        <h3>Leave a Review</h3>
      <div class="stars-select" dir="ltr">
  <span
    v-for="n in 5"
    :key="n"
    @click="newRating.rating = n"
    class="star-select"
    :class="{ filled: n <= newRating.rating }"
  >&#9733;</span>
</div>
        <textarea v-model="newRating.comment" placeholder="Write your feedback..." class="comment-input"></textarea>
        <button @click="submitRating" class="btn-primary">Submit</button>
      </div>
    </div>

    <!-- PAYMENT MODAL -->
    <div v-if="openPayment" class="modal-overlay">
      <div class="modal-content">
        <h2>Payment Details</h2>
        <p>Enter payment method:</p>
        <select v-model="payment.method" class="input">
          <option disabled value="">Select method</option>
          <option value="card">Credit Card</option>
          <option value="paypal">PayPal</option>
        </select>

        <div v-if="payment.method === 'card'" class="card-details">
          <input v-model="payment.card.number" placeholder="Card Number" class="input"/>
          <input v-model="payment.card.expiry" placeholder="MM/YY" class="input"/>
          <input v-model="payment.card.cvc" placeholder="CVC" class="input"/>
        </div>

        <div class="modal-actions">
          <button @click="submitPayment" class="btn-primary">Pay</button>
          <button @click="openPayment = false" class="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import api from '../services/api';
import { useAuthStore } from '../store/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const course = ref({});
const lessons = ref([]);
const progress = ref(null);
const selectedStatus = ref('');
const ratings = ref([]);
const newRating = ref({ course_id: route.params.id, rating: 0, comment: '' });

const openPayment = ref(false);
const payment = ref({
  method: '',
  card: { number: '', expiry: '', cvc: '' }
});

const fetchCourse = async () => { const res = await api.get(`/api/courses/${route.params.id}`); course.value = res.data; };
const fetchLessons = async () => { const res = await api.get(`/api/courses/${route.params.id}/lessons`); lessons.value = res.data; };
const fetchRatings = async () => { const res = await api.get(`/api/courses/${route.params.id}/ratings`); ratings.value = res.data; };
const fetchProgress = async () => {
  const res = await api.get('/api/progress');
  const found = res.data.find(p => p.course_id == route.params.id);
  if (found) { progress.value = found; selectedStatus.value = found.status; }
};

const handleLessonClick = (id) => {
  if (course.value.is_paid) Swal.fire('Locked', 'Please pay to access lessons.', 'warning');
  else router.push(`/lessons/${id}`);
};

const handleProgress = async () => {
  if (course.value.is_paid) return Swal.fire('Locked', 'Please pay to update progress.', 'warning');
  if (!selectedStatus.value) return Swal.fire('Error', 'Select status first.', 'error');
  const payload = { course_id: course.value.id, status: selectedStatus.value };
  if (progress.value) await api.put(`/api/progress/${progress.value.id}`, payload);
  else await api.post('/api/progress', payload);
  Swal.fire('Success', 'Progress saved.', 'success');
  fetchProgress();
};

const submitRating = async () => {
  if (course.value.is_paid) return Swal.fire('Locked', 'Please pay to leave a review.', 'warning');
  if (!newRating.value.rating) return Swal.fire('Error', 'Rate first.', 'error');
  await api.post('/api/ratings', newRating.value);
  newRating.value = { course_id: route.params.id, rating: 0, comment: '' };
  Swal.fire('Success', 'Thank you for your feedback.', 'success');
  fetchRatings();
};

const submitPayment = () => {
  Swal.fire('Paid!', 'Your payment was fail.', 'error');
  openPayment.value = false;
  course.value.is_paid = true;
};

onMounted(() => {
  fetchCourse();
  fetchLessons();
  fetchRatings();
  fetchProgress();
});
</script>

<style scoped>
.page-container { max-width: 800px; margin: 0 auto; padding: 20px; direction: ltr; font-family: Arial, sans-serif; }
.payment-banner { display: flex; justify-content: space-between; align-items: center; background: #ffeeba; padding: 12px; border-radius: 8px; margin-bottom: 16px; }
.banner-text { font-size: 16px; }
.course-header { background: white; padding: 20px; box-shadow: 0px 2px 8px rgba(0,0,0,0.1); border-radius: 8px; text-align: center; margin-bottom: 24px; }
.category-tag { background: #e2e3e5; padding: 6px 12px; border-radius: 20px; font-size: 14px; margin-top: 8px; display: inline-block; }
.lessons-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
.lesson-card { background: #f8f9fa; padding: 16px; border-radius: 8px; cursor: pointer; transition: transform .2s; }
.lesson-card:hover { transform: translateY(-4px); }
.progress-section, .ratings-section { background: white; padding: 20px; border-radius: 8px; margin-bottom: 24px; box-shadow: 0px 2px 8px rgba(0,0,0,0.05); }
.ratings-section { direction: ltr; }
.feedback-list .feedback-card { margin-bottom: 12px; }
.feedback-header { display: flex; justify-content: space-between; align-items: center; }
.stars-display .star { color: gold; font-size: 18px; margin-left: 4px; }

.submit-feedback { margin-top: 16px; }
.stars-select .star-select { font-size: 24px; color: #ccc; cursor: pointer; margin-right: 4px; }
.stars-select .filled { color: gold; }
.comment-input { width: 100%; min-height: 80px; margin-top: 8px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; }
.btn-primary { background: #2563eb; color: white; border: none; padding: 10px 16px; border-radius: 4px; cursor: pointer; }
.btn-secondary { background: #ccc; color: #333; border: none; padding: 10px 16px; border-radius: 4px; cursor: pointer; margin-left: 8px; }
.input { width: 100%; padding: 8px; margin: 8px 0; border: 1px solid #ccc; border-radius: 4px; }
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; justify-content: center; align-items: center; }
.modal-content { background: white; padding: 24px; border-radius: 8px; width: 90%; max-width: 400px; text-align: right; }
.modal-actions { display: flex; justify-content: flex-end; margin-top: 16px; }
.stars-display {
  direction: ltr !important; /* إجبار الاتجاه من اليسار إلى اليمين */
  display: flex;
}

.stars-display .star {
  color: #ccc;
  font-size: 20px;
  margin-right: 4px;
}

.stars-display .filled {
  color: gold;
}
.select1{
  height: 30px;
  margin-right: 10px;
}
</style>
