<template>
  <div class="container">
    <div class="top-header">
      <h1 class="title">Teacher Dashboard</h1>
      <div class="tabs">
  <button @click="activeTab = 'courses'" :class="activeTab === 'courses' ? 'active-tab' : ''">Courses</button>
  <button @click="activeTab = 'questions'" :class="activeTab === 'questions' ? 'active-tab' : ''">Student Questions</button>
</div>

      <div  v-if="activeTab === 'courses'"  class="top-actions">
        <input v-model="searchQuery" placeholder="Search for a course..." class="input search-input" />
        <button @click="openCreate = true" class="btn-primary">+ Add New Course</button>
      </div>
    </div>

    <div v-if="filteredCourses.length === 0" class="no-courses">
      No matching courses found.
    </div>
<!-- Student Questions -->
<div v-if="activeTab === 'questions'" class="questions-section">
  <h2 class="text-2xl font-semibold text-gray-800 mb-4">Student Questions</h2>

  <div v-if="questions.length === 0" class="text-gray-500">No student questions available.</div>

 <div v-for="question in questions" :key="question.id" class="question-card">
  <p><strong>From:</strong> {{ question.student.name }}</p>
  <p class="question-text"><strong>Question:</strong> {{ question.question }}</p>

  <div v-if="question.answer" class="answer-block">
    <p><strong>Your Answer:</strong></p>
    <textarea
      v-model="question.answer"
      class="input"
      placeholder="Write or update your answer..."
      rows="4"
    ></textarea>
    <button @click="saveAnswer(question)" class="btn-primary mt-2">
      Edit Answer
    </button>
  </div>

  <div v-else class="answer-form">
    <textarea
      v-model="questionResponses[question.id]"
      placeholder="Write your answer..."
      class="input"
    ></textarea>
    <button @click="submitAnswer(question.id)" class="btn-primary mt-2">
      Send Answer
    </button>
  </div>

  <!-- زر الحذف -->
  <button @click="deleteQuestion(question.id)" class="btn-danger mt-2">
    Delete Question
  </button>
</div>

</div>

    <div  v-if="activeTab === 'courses'" class="courses-grid">
      <div v-for="course in filteredCourses" :key="course.id" class="course-card">
        <h3 class="course-title">{{ course.title }}</h3>
        <p class="course-category">Category: {{ course.category }}</p>
        <p class="course-paid" :class="course.is_paid ? 'paid' : 'free'">
          {{ course.is_paid ? 'Paid 💰' : 'Free 🆓' }}
        </p>

        <button @click="fetchLessons(course.id)" class="btn-secondary">View Lessons</button>
        <button @click="openCreateLesson = true; newLesson.course_id = course.id" class="btn-primary">+ Add New Lesson</button>

        <ul v-if="lessonsMap[course.id]" class="lessons-list">
          <li v-for="lesson in lessonsMap[course.id]" :key="lesson.id" class="lesson-item">
            <router-link :to="`/lessons/${lesson.id}`" class="lesson-link">{{ lesson.title }}</router-link>
            <div>
              <button class="btn-secondary" @click="editLesson(lesson)">Edit</button>
              <button class="btn-danger" @click="deleteLesson(lesson.id, course.id)">Delete</button>
            </div>
          </li>
        </ul>

        <div class="actions">
          <button class="btn-secondary" @click="editCourse(course)">Edit</button>
          <button class="btn-danger" @click="deleteCourse(course.id)">Delete</button>
        </div>
      </div>
    </div>

    <!-- Add Course Modal -->
    <div v-if="openCreate" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">Add Course</h2>
        <input v-model="newCourse.title" placeholder="Title" class="input" />
        <textarea v-model="newCourse.description" placeholder="Description" class="input"></textarea>
        <select v-model="newCourse.category" class="input select-input">
          <option disabled value="">Select Category</option>
          <option value="science">Science</option>
          <option value="programming">Programming</option>
          <option value="art">Art</option>
          <option value="cooking">Cooking</option>
          <option value="sports">Sports</option>
          <option value="farming">Farming</option>
        </select>
        <select v-model="newCourse.is_paid" class="input select-input">
          <option disabled value="">Is the course paid?</option>
          <option :value="true">Yes - Paid</option>
          <option :value="false">No - Free</option>
        </select>
        <button @click="createCourse" class="btn-primary">Save</button>
        <button @click="openCreate = false" class="btn-secondary">Cancel</button>
      </div>
    </div>

    <!-- Edit Course Modal -->
    <div v-if="openEditCourse" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">Edit Course</h2>
        <input v-model="editedCourse.title" placeholder="Title" class="input" />
        <textarea v-model="editedCourse.description" placeholder="Description" class="input"></textarea>
        <select v-model="editedCourse.category" class="input select-input">
          <option disabled value="">Select Category</option>
          <option value="science">Science</option>
          <option value="programming">Programming</option>
          <option value="art">Art</option>
          <option value="cooking">Cooking</option>
          <option value="sports">Sports</option>
          <option value="farming">Farming</option>
        </select>
        <select v-model="editedCourse.is_paid" class="input select-input">
          <option disabled value="">Is the course paid?</option>
          <option :value="true">Yes - Paid</option>
          <option :value="false">No - Free</option>
        </select>
        <button @click="updateCourse" class="btn-primary">Update</button>
        <button @click="openEditCourse = false" class="btn-secondary">Cancel</button>
      </div>
    </div>

    <!-- Add Lesson Modal -->
    <div v-if="openCreateLesson" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">Add Lesson</h2>
        <input v-model="newLesson.title" placeholder="Title" class="input" />
        <textarea v-model="newLesson.video_path" placeholder="Video Path" class="input"></textarea>
        <input v-model="newLesson.duration" placeholder="Duration (in minutes)" class="input" />
        <button @click="createLesson" class="btn-primary">Save</button>
        <button @click="openCreateLesson = false" class="btn-secondary">Cancel</button>
      </div>
    </div>

    <!-- Edit Lesson Modal -->
    <div v-if="openEditLesson" class="modal-overlay">
      <div class="modal">
        <h2 class="modal-title">Edit Lesson</h2>
        <input v-model="editedLesson.title" placeholder="Title" class="input" />
        <textarea v-model="editedLesson.video_path" placeholder="Video Path" class="input"></textarea>
        <input v-model="editedLesson.duration" placeholder="Duration (in minutes)" class="input" />
        <button @click="updateLesson" class="btn-primary">Update</button>
        <button @click="openEditLesson = false" class="btn-secondary">Cancel</button>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../services/api'
import { useAuthStore } from '../../store/auth'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const auth = useAuthStore()
const router = useRouter()

const courses = ref([])
const lessonsMap = ref({})
const searchQuery = ref('')

const openCreate = ref(false)
const openEditCourse = ref(false)
const openCreateLesson = ref(false)
const openEditLesson = ref(false)
const activeTab = ref('courses')

const questions = ref([])
const questionResponses = ref({})

const newCourse = ref({ title: '', description: '', category: '', is_paid: false })
const editedCourse = ref({ id: '', title: '', description: '', category: '', is_paid: false })

const newLesson = ref({ course_id: '', title: '', video_path: '', duration: '' })
const editedLesson = ref({ id: '', course_id: '', title: '', video_path: '', duration: '' })

const filteredCourses = computed(() =>
  courses.value.filter(course =>
    course.title.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
)

const fetchCourses = async () => {
  try {
    const res = await api.get(`/api/teachers/${auth.user.id}/courses`)
    courses.value = res.data
  } catch {
    Swal.fire('Error', 'Failed to load courses', 'error')
  }
}

const fetchLessons = async (courseId) => {
  try {
    const res = await api.get(`/api/courses/${courseId}/lessons`)
    lessonsMap.value[courseId] = res.data
  } catch {
    Swal.fire('Error', 'Failed to load lessons', 'error')
  }
}

const createCourse = async () => {
  try {
    await api.post('/api/courses', newCourse.value)
    openCreate.value = false
    newCourse.value = { title: '', description: '', category: '', is_paid: false }
    fetchCourses()
    Swal.fire('Added', 'Course added successfully.', 'success')
  } catch {
    Swal.fire('Error', 'Failed to add course', 'error')
  }
}

const editCourse = (course) => {
  editedCourse.value = { ...course }
  openEditCourse.value = true
}

const updateCourse = async () => {
  try {
    await api.put(`/api/courses/${editedCourse.value.id}`, editedCourse.value)
    openEditCourse.value = false
    fetchCourses()
    Swal.fire('Updated', 'Course updated successfully.', 'success')
  } catch {
    Swal.fire('Error', 'Failed to update course', 'error')
  }
}

const deleteCourse = async (id) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: 'This course and all its lessons will be deleted!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
  })

  if (result.isConfirmed) {
    try {
      await api.delete(`/api/courses/${id}`)
      fetchCourses()
      Swal.fire('Deleted', 'Course deleted successfully.', 'success')
    } catch {
      Swal.fire('Error', 'Failed to delete course', 'error')
    }
  }
}

const createLesson = async () => {
  try {
    await api.post('/api/lessons', newLesson.value)
    openCreateLesson.value = false
    const courseId = newLesson.value.course_id
    newLesson.value = { course_id: '', title: '', video_path: '', duration: '' }
    fetchLessons(courseId)
    Swal.fire('Added', 'Lesson added successfully.', 'success')
  } catch {
    Swal.fire('Error', 'Failed to add lesson', 'error')
  }
}

const editLesson = (lesson) => {
  editedLesson.value = { ...lesson }
  openEditLesson.value = true
}

const updateLesson = async () => {
  try {
    await api.put(`/api/lessons/${editedLesson.value.id}`, editedLesson.value)
    openEditLesson.value = false
    fetchLessons(editedLesson.value.course_id)
    Swal.fire('Updated', 'Lesson updated successfully.', 'success')
  } catch {
    Swal.fire('Error', 'Failed to update lesson', 'error')
  }
}

const deleteLesson = async (lessonId, courseId) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: 'This lesson will be deleted!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
  })

  if (result.isConfirmed) {
    try {
      await api.delete(`/api/lessons/${lessonId}`)
      fetchLessons(courseId)
      Swal.fire('Deleted', 'Lesson deleted successfully.', 'success')
    } catch {
      Swal.fire('Error', 'Failed to delete lesson', 'error')
    }
  }
}


const fetchQuestions = async () => {
  try {
    // const res = await api.get(`/api/inquiries/respond/${auth.user.id}`)
    const res =await api.get(`/api/inquiries/public/${auth.user.id}`)
    
    questions.value = res.data  

  } catch(error) {
    Swal.fire('Error', `Failed to load questions${error}`, 'error')
  }
}

const submitAnswer = async (questionId) => {
  try {
    const answer = questionResponses.value[questionId]
    if (!answer) return Swal.fire('Error', 'Answer cannot be empty.', 'error')

    await api.post(`/api/inquiries/respond/${questionId}`, { answer })
    Swal.fire('Answered', 'Your response has been sent.', 'success')
    fetchQuestions()
  } catch {
    Swal.fire('Error', 'Failed to submit answer.', 'error')
  }
}
const saveAnswer = async (question) => {
  try {
    await api.put(`/api/inquiries/${question.id}/answer`, {
      answer: question.answer,
    })
    Swal.fire('Saved', 'Answer has been saved successfully.', 'success')
  } catch (err) {
    console.error(err)
    Swal.fire('Error', 'Failed to save answer.', 'error')
  }
}
const deleteQuestion = async (id) => {
  const result = await Swal.fire({
    title: 'Are you sure?',
    text: 'This question will be permanently deleted.',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel',
  })

  if (result.isConfirmed) {
    try {
      await api.delete(`/api/inquiries/${id}`)
      questions.value = questions.value.filter(q => q.id !== id)
      Swal.fire('Deleted!', 'The question has been deleted.', 'success')
    } catch {
      Swal.fire('Error', 'Failed to delete the question.', 'error')
    }
  }
}

onMounted(() => {
  if (auth.user.type !== 'teacher') return router.push('/login')
  fetchCourses()
fetchQuestions()


})
</script>


<style scoped>
.container {
  padding: 2rem;
  max-width: 1100px;
  margin: auto;
  display: flex;
  flex-direction: column;
  gap: 2rem; /* مسافة بين العناصر */
}

/* هذا الجزء يضمن أن يبقى الهيدر في الأعلى مع تنسيق مرتب */
.top-header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  position: relative;
  z-index: 1;
 
}

/* محتوى الكورسات */


.title {
  font-size: 2rem;
  font-weight: bold;
margin: auto;
}

.top-actions {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  align-items: center;
}

.search-input {
  max-width: 300px;
  flex: 1;
margin-left: 150px;

}

.no-courses {
  color: #6b7280;
  margin-top: 1rem;
  text-align: center;
}

/* شبكة الكورسات */
.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  column-gap: 1.5rem; /* مسافة بين الأعمدة */
  row-gap: 8rem;  
  width: 100%;
}
.course-card {
  background: #f8fafc;
  padding: 1rem;
  border-radius: 10px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%; /* هذا يجعل كل البطاقات بنفس الطول */
}


.course-title {
  font-size: 1.2rem;
  font-weight: 600;
  margin-bottom: 0.4rem;
}

.course-category {
  font-size: 0.95rem;
  color: #475569;
  margin-bottom: 0.2rem;
}

.course-paid {
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 0.8rem;
}
.course-paid.paid {
  color: #16a34a;
}
.course-paid.free {
  color: #1d4ed8;
}

.actions {
  display: flex;
  gap: 0.5rem;
  margin-top: 1rem;
}

/* قائمة المحاضرات */
.lessons-list {
  list-style: none;
  padding-left: 0;
  margin-top: 1rem;
}

.lesson-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
}

.lesson-link {
  color: #2563eb;
  text-decoration: none;
}
.lesson-link:hover {
  text-decoration: underline;
}

/* أزرار */
.btn-primary, .btn-secondary, .btn-danger {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  transition: background-color 0.2s ease;
}

.btn-primary {
  background-color: #2563eb;
  color: white;
}
.btn-primary:hover {
  background-color: #1e40af;
}

.btn-secondary {
  background-color: #e2e8f0;
  color: #1e293b;
}
.btn-secondary:hover {
  background-color: #cbd5e1;
}

.btn-danger {
  background-color: #dc2626;
  color: white;
}
.btn-danger:hover {
  background-color: #b91c1c;
}

/* المودال */
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background-color: white;
  padding: 2rem;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
}

.modal-title {
  font-size: 1.2rem;
  font-weight: bold;
  margin-bottom: 1rem;
  text-align: center;
}

.input {
  width: 90%;
  padding: 10px;
  margin-bottom: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
}
.tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}
.tabs button {
  padding: 8px 16px;
  background-color: #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  border: none;
}
.tabs .active-tab {
  background-color: #2563eb;
  color: white;
}

.questions-section {
  background-color: #f9fafb;
  padding: 1rem;
  border-radius: 8px;
}

.question-card {
  background-color: #ffffff;
  padding: 1rem;
  margin-bottom: 1rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.question-text {
  margin-top: 0.5rem;
  margin-bottom: 0.5rem;
}

.answer-block {
  background-color: #e0f2fe;
  padding: 0.75rem;
  border-radius: 6px;
  margin-top: 0.5rem;
}

.answer-form textarea {
  min-height: 60px;
}

</style>
