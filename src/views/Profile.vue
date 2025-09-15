<template>
  <div class="profile-page max-w-4xl mx-auto p-6">
    <button @click="myfun" class="logout-btn bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition duration-200">
      Logout
    </button>
    <h1 class="text-3xl font-bold text-center mb-6 text-gray-900">My Profile</h1>

    <!-- تبويبات التنقل -->
   <div class="tabs flex flex-wrap justify-center mb-6 gap-3">
  <button class="btn" @click="tab = 'profile'" :class="tab === 'profile' ? 'active-tab' : 'inactive-tab'">Profile</button>
  <button class="btn" @click="tab = 'settings'" :class="tab === 'settings' ? 'active-tab' : 'inactive-tab'">Settings</button>
  <button class="btn" @click="tab = 'friends'" :class="tab === 'friends' ? 'active-tab' : 'inactive-tab'">Friends</button>
  <button class="btn" @click="tab = 'teachers'" :class="tab === 'teachers' ? 'active-tab' : 'inactive-tab'">Teachers</button>
  <button class="btn" @click="tab = 'questions'" :class="tab === 'questions' ? 'active-tab' : 'inactive-tab'">Questions</button>
  <button class="btn" @click="tab = 'Add_friends'" :class="tab === 'Add_friends' ? 'active-tab' : 'inactive-tab'">Add Friends</button>
  <button class="btn" @click="tab = 'friend_requests'" :class="tab === 'friend_requests' ? 'active-tab' : 'inactive-tab'">Requests</button>
</div>



    <!-- قسم المعلومات الشخصية -->
    <div v-if="tab === 'profile'" class="user-info bg-white p-6 shadow-lg rounded-lg mb-8">
      <div class="mb-4">
        <label class="block text-gray-700 font-medium">Name:</label>
        <input v-model="editUser.name" class="input" />
      </div>
      <div class="mb-4">
        <label class="block text-gray-700 font-medium">Email:</label>
        <input :value="user.email" disabled class="input bg-gray-100 cursor-not-allowed" />
      </div>
      <div class="mb-4">
        <label class="block text-gray-700 font-medium">Phone:</label>
        <input v-model="editUser.phone" class="input" />
      </div>
      <div class="mb-4">
        <label class="block text-gray-700 font-medium">Interest:</label>
        
        <select v-model="editUser.interest_field" class="select-input">
<option disabled value="">Select field of interest</option>
<option value="science">Scientific</option>
<option value="programming">Programming</option>
<option value="art">Artistic</option>
<option value="cooking">Cooking</option>
<option value="sports">Sports</option>
<option value="farming">Agriculture</option>
</select>
      </div>
      <br>
      <button @click="updateProfile" class="btn bg-green-600 hover:bg-green-700 text-white">Save Changes</button>
    </div>

    <!-- قسم الإعدادات -->
    <div v-if="tab === 'settings'" class="bg-white p-6 shadow-lg rounded-lg mb-8">
      <div class="flex items-center justify-between mb-4">
        <span class="text-gray-800 font-medium">Receive Email Notifications</span>
        <input type="checkbox" v-model="settings.notifications" class="toggle-checkbox" />
      </div>
      <div class="flex items-center justify-between mb-4">
        <span class="text-gray-800 font-medium">Make Profile Public</span>
        <input type="checkbox"   v-model="settings.publicProfile" class="toggle-checkbox" />
      </div>
      <button class="btn bg-indigo-600 hover:bg-indigo-700 text-white mt-4" @click="saveSettings">
        Save Settings
      </button>
    </div>

    <!-- قسم الكورسات -->
    <div v-if="tab === 'profile'" >
      <h2 class="text-2xl font-semibold text-gray-800 mb-4">Course Progress</h2>

      <!-- فلترة الكورسات -->
      <div class="filter-tabs flex flex-wrap justify-center gap-3 mb-4">
        <button
          v-for="filter in filters"
          :key="filter"
          @click="activeFilter = filter"
          :class="activeFilter === filter ? 'active-filter' : 'filter-btn'"
        >
          {{ getStatusLabel(filter) }}
        </button>
      </div>

      <div v-if="filteredCourses.length === 0" class="text-gray-500 text-center">No course progress for this filter.</div>

      <div class="courses-grid">
        <div v-for="item in filteredCourses" :key="item.id" class="course-card">
          <div class="card-header">
            <h2 class="course-title">{{ item.course.title }}</h2>
            <span class="course-category">{{ item.course.category }}</span>
          </div>

          <div class="card-body">
            <p class="course-description">
              {{ item.course.description?.slice(0, 100) || 'No description' }}...
            </p>

            <div class="course-type" :class="item.course.is_paid ? 'paid' : 'free'">
             {{ item.course.is_paid ? 'Paid 💰' : 'Free 🆓' }}
            </div>

            <div class="course-progress">
              <span :class="['status-badge', item.status]">
                {{ getStatusLabel(item.status) }}
              </span>
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: progressPercent(item.status) + '%' }"></div>
              </div>
            </div>
          </div>

          <div  class="card-footer">
            <router-link :to="`/courses/${item.course.id}`" class="view-link">View Course</router-link>
          </div>
        </div>
      </div>
    </div>
    <!-- قسم الأصدقاء -->
<div v-if="tab === 'friends'">
  <h2 class="text-2xl font-semibold text-gray-800 mb-4">My Friends</h2>
  <div v-if="friends.length === 0" class="text-center text-gray-500">No friends found.</div>
  <div v-else class="space-y-6">
    <div v-for="friend in friends" :key="friend.id" class="bg-white p-4 rounded-lg shadow-md">
      <h3 class="text-lg font-bold text-gray-900">{{ friend.name }}</h3>
      <p class="text-sm text-gray-600 mb-2"><b>Interest: </b>{{ friend.interest_field}}</p>
      <div v-if="friend.progresses.length === 0" class="text-sm text-gray-500">No courses watched.</div>
      <ul class="list-disc ml-6 text-sm" v-else>
        <li v-for="prog in friend.progresses" :key="prog.id">
          <div v-if="prog.course.id ==null">
  <b>Course: </b> {{ prog.course.title  }} -<b>Status: </b> <span class="italic">{{ prog.status}}</span>
          </div>
          <router-link v-else :to="`/courses/${prog.course.id}`" class="view-link">
                     <b>Course: </b> {{ prog.course.title  }} -<b>Status: </b> <span class="italic">{{ prog.status}}</span>
          </router-link>
          
                   

        </li>
      </ul>
    </div>
  </div>
</div>
<!-- قسم الأساتذة -->
<div v-if="tab === 'teachers'">
  <h2 class="text-2xl font-semibold text-gray-800 mb-4">Teachers</h2>
   <div class="search-bar">
  <input
    v-model="searchTeacher"
    placeholder="Search by name..."
    class="input w-full"
  />
</div>
  <div v-if="teachers.length === 0" class="text-center text-gray-500">No teachers found.</div>
  <div class="space-y-6">   
    <div  v-for="teacher in filteredSearchTeacher" :key="teacher.id"  class="bg-white p-4 rounded-lg shadow flex justify-between items-start">
      <div>
        <span class="text-lg font-bold text-gray-900" style="font-weight: bold;">Name</span><p>{{ teacher.name }}</p>
        <span class="text-sm text-gray-600 mb-2" style="font-weight: bold;">Email</span><p>{{ teacher.email || 'Not specified' }}</p>
      
      
      </div>
      <button
        @click="askQuestion(teacher.id)"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded self-start"
      >
        Ask a Question
      </button>
    </div>
  </div>
</div>

<!-- قسم اضافة صديق -->

<div v-if="tab === 'Add_friends'">


  <h2 class="text-2xl font-semibold text-gray-800 mb-4">Add Friends</h2>
  <div class="search-bar">
  <input
    v-model="searchFriend"
    placeholder="Search by name..."
    class="input w-full"
  />
</div>
  <div v-if="addfriends.length === 0" class="text-center text-gray-500">No users found.</div>
  <div v-for="user in filteredAddFriends" :key="user.id" class="bg-white p-4 rounded-lg shadow mb-3 flex justify-between items-center">
    <div>
      <h3 class="font-semibold text-gray-900">{{ user.name }}</h3>
      <p class="text-sm text-gray-600">Interest: {{ user.interest_field || '–' }}</p>
      <p class="text-sm text-gray-500">Status: <strong>{{ friendshipStatus(user) }}</strong></p>
    </div>
    <div class="flex gap-2">
      <button
        v-if="friendshipStatus(user) === 'Not Friends'"
        @click="sendFriendRequest(user.id)"
       class="btn btn11"
      >
        ➕ Add
      </button>
      <button
        v-else-if="friendshipStatus(user) === 'Pending'"
        @click="cancelFriendRequest(user.id)"
      class="btn btn11"
      >
        ⏳ Pending
      </button>
      <button
        v-else-if="friendshipStatus(user) === 'Friends'"
        @click="removeFriend(user.id)"
     class="btn btn11"
      >
        ❌ Remove
      </button>
    </div>
  </div>
</div>

<div v-if="tab === 'friend_requests'">
  <h2 class="text-2xl font-semibold text-gray-800 mb-4">Friend Requests</h2>
  <div v-if="friendRequestsReceived.length === 0" class="text-center text-gray-500">No incoming friend requests.</div>
  <div
    v-for="request in friendRequestsReceived"
    :key="request.id"
    class="bg-white p-4 rounded-lg shadow mb-3 flex justify-between items-center"
  >
    <div>
      <h3 class="font-semibold text-gray-900">{{ request.name }}</h3>
      
    </div>
    <div class="flex gap-2">
      <button
        @click="acceptFriend(request.id)"
        class="btn btn11"
      >
        ✔ Accept
      </button>
      <button
        @click="rejectFriend(request.id)"
        class="btn btn11"
      >   
        ❌ Reject
      </button>
    </div>
  </div>
</div>



<div v-if="tab === 'questions'">
  <h2 class="text-2xl font-semibold text-gray-800 mb-4">My Questions</h2>
  <div v-if="inquiries.length === 0" class="text-center text-gray-500">You haven't asked any questions yet.</div>
  <ul class="space-y-4">
    <li v-for="q in inquiries" :key="q.id" class="bg-white shadow rounded-lg p-4">
      <p class="text-gray-700 font-medium">Teacher: {{ q.teacher.name }}</p>
      <p class="text-sm text-gray-600 mt-1">Question: {{ q.question }}</p>
      <p v-if="q.answer" class="mt-2 text-green-700 font-semibold">Answer: {{ q.answer }}</p>
        <button @click="deleteQuestion(q.id)" class="btn-danger mt-2">
    Delete Question
  </button>
    </li>
  </ul>
  
</div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import api from '../services/api';
import { useAuthStore } from '../store/auth';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';

const router = useRouter();
const auth = useAuthStore();

const tab = ref('profile');
const user = ref({});
const editUser = ref({});
const progress = ref([]);
const friends = ref([]);
const teachers = ref([]);
const inquiries = ref([]);
const addfriends = ref([]);
const friendRequestsReceived = ref([]);

const friendRequests = ref([]); // الأشخاص الذين أرسلت لهم طلبات
const currentFriends = ref([]); // الأصدقاء الحاليين

const searchFriend = ref("");
const searchTeacher = ref("");


const filteredAddFriends = computed(() => {
  if (!searchFriend.value.trim()) return addfriends.value;
  return addfriends.value.filter(user =>
    user.name.toLowerCase().includes(searchFriend.value.toLowerCase())
  );
});
const filteredSearchTeacher = computed(() => {
  if (!searchTeacher.value.trim()) return teachers.value;
  return teachers.value.filter(teacher =>
    teacher.name.toLowerCase().includes(searchTeacher.value.toLowerCase())
  );
});

const settings = ref({
  notifications: true,
  publicProfile:true,
});

// فلترة الكورسات
const activeFilter = ref('all');
const filters = ['all', 'watching', 'completed', 'later'];

const filteredCourses = computed(() => {
  if (activeFilter.value === 'all') return progress.value;
  return progress.value.filter(item => item.status === activeFilter.value);
});

function myfun() {
  auth.logout();
  router.replace('/login');
}

const fetchProfile = async () => {
  const res = await api.get('/api/user');
  user.value = res.data;
    

  editUser.value = { ...res.data };
  console.log( res.data['public_profile']);
   settings.value={ notifications: true,publicProfile :res.data['public_profile']};
};


const fetchProgress = async () => {
  const res = await api.get('/api/progress');
  progress.value = res.data;
 
};

const updateProfile = async () => {
  try {
    await api.put('/api/user', editUser.value, {
      headers: {
        Authorization: `Bearer ${auth.token}`,
      },
    });
  Swal.fire({
icon: 'success',
title: 'Updated successfully',
text: 'Your personal information was updated successfully.',
});
fetchProfile();
} catch (e) {
console.error(e.response?.data || e.message);
Swal.fire({
icon: 'error',
title: 'An error occurred',
text: 'Unable to update information, please try again later.',
});
}
};

const saveSettings = async () => {
  try {
    await api.put(`/api/users/${auth.user.id}/settings`, settings.value)
    Swal.fire('Saved', 'Settings updated successfully.', 'success')
  } catch {
    Swal.fire('Error', 'Failed to save settings.', 'error')
  }
}


const getStatusLabel = (status) => {
switch (status) {
case 'watching': return 'Watching';
case 'completed': return 'Completed';
case 'later': return 'later';
case 'all': return 'all';
default: return 'unknown';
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
const fetchFriends = async () => {
  try {
    const res = await api.get('/api/friends');
    const allFriends = res.data;

    const altRes = await api.get('/api/friends1');
    const altFriends = altRes.data;

    const finalFriends = allFriends.map(friend => {
      if (friend.public_profile === true) {
        return friend;
      } else {
        // بديل للصديق الحالي من friends1 حسب الـ id
        return altFriends.find(f => f.id === friend.id) || null;
      }
    }).filter(f => f !== null); // تخلص من nulls

    friends.value = finalFriends;
    console.log('Final Friends:', friends.value);
  } catch (error) {
    console.error('Error fetching friends:', error);
  }
};


      

const fetchTeachers = async () => {
  const res = await api.get('/api/teachers');
  teachers.value = res.data;
};
const fetchAddFriends = async () => {
  const res = await api.get('/api/addfriends');
  addfriends.value = res.data; // array of students
  friendRequests.value = res.data
    .filter(u => u.friendship_status === 'pending')
    .map(u => u.id);
  currentFriends.value = res.data
    .filter(u => u.friendship_status === 'accepted')
    .map(u => u.id);
};

const friendshipStatus = (u) => {
  if (currentFriends.value.includes(u.id)) return 'Friends';
  if (friendRequests.value.includes(u.id)) return 'Pending';
  return 'Not Friends';
};

const sendFriendRequest = async (id) => {
try {
await api.post('/api/friends/request', { friend_id: id });
await fetchAddFriends();
Swal.fire('Sent', 'Friend request sent successfully', 'success');
} catch (error) {
Swal.fire('Error', 'An error occurred while sending the request', 'error');
}
};

const cancelFriendRequest = async (id) => {
const result = await Swal.fire({
title: 'Are you sure?',
text: 'This friend request will be removed.',
icon: 'warning',
showCancelButton: true,
confirmButtonText: 'Yes, delete',
cancelButtonText: 'Cancel'
});

if (result.isConfirmed) {
try {
await api.post('/api/friends/cancel', { friend_id: id, status: 'rejected' });

await fetchAddFriends();
Swal.fire('Cancelled', 'Friend request cancelled', 'info');
} catch (error) {
Swal.fire('Error', 'Request not cancelled successfully', 'error');
}
}
};
const removeFriend = async(id) => {
const result = await Swal.fire({
title: 'Are you sure?',
text: 'This friend will be removed from your list.',
icon: 'warning',
showCancelButton: true,
confirmButtonText: 'Yes, delete',
cancelButtonText: 'Cancel'
});

if (result.isConfirmed) {
try {
await api.post('/api/friends/remove', { friend_id: id });
await fetchAddFriends();
await fetchFriends();

Swal.fire('Deleted', 'Friend removed from your list', 'success');
} catch (e) {
Swal.fire('Error', 'Friend not removed, try again', 'error');
}
}
};

const fetchFriendRequests = async() => {
const res = await api.get('/api/friends/requests');
friendRequestsReceived.value = res.data;
};

const acceptFriend = async(id) => {
try {
await api.post('/api/friends/accept', { sender_id: id });
await fetchFriendRequests();
await fetchAddFriends();
await fetchFriends();
Swal.fire('Accepted', 'Friend request accepted', 'success');
} catch (error) {
Swal.fire('Error', 'Friend request not accepted successfully', 'error');
}
};

const rejectFriend = async (id) => {
  await api.post('/api/friends/remove', { friend_id: id });
  await fetchFriendRequests();
};
const askQuestion = async (teacherId) => {
  const { value: question } = await Swal.fire({
    title: 'Ask a question',
    input: 'textarea',
    inputLabel: 'Your Question',
    inputPlaceholder: 'Type your question here...',
    inputAttributes: {
      'aria-label': 'Your question'
    },
    showCancelButton: true
  });

  if (question) {
    try {
      console.log({ teacherId, question });

  await api.post('/api/inquiries/send', {
  teacher_id: teacherId,
  question: question,
}, {
  headers: {
    Authorization: `Bearer ${auth.token}`
  }
});


      Swal.fire('Sent!', 'Your question was sent successfully.', 'success');
  fetchInquiries();

    } catch (error) {
      Swal.fire('Error','Your question was sent faill' , 'error');
    }
  }
};
const fetchInquiries = async () => {
  const res = await api.get('/api/inquiries/private');
  inquiries.value = res.data;
};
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
      inquiries.value = inquiries.value.filter(q => q.id !== id)
      Swal.fire('Deleted!', 'The question has been deleted.', 'success')
    } catch {
      Swal.fire('Error', 'Failed to delete the question.', 'error')
    }
  }
}

onMounted(() => {
  fetchProfile();
 
  fetchProgress();
  fetchFriends();
  fetchTeachers();
  fetchInquiries();
  fetchAddFriends();
  fetchFriendRequests();
});
</script>

<style scoped>
.profile-page {
  padding: 24px;
  background-color: #f9fafb;
  min-height: 100vh;
}

.tabs button {
  padding: 0.5rem 1.2rem;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  margin-left: 10px;
  cursor: pointer;
  transition: background-color 0.2s;
}
.tabClass {
  background-color: #e5e7eb;
  color: #1f2937;
}
.activeTabClass {
  background-color: #2563eb;
  color: white;
}

.input {
  width: 100%;
  padding: 10px;
  margin-top: 6px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  background-color: #f9fafb;
  transition: all 0.3s ease;
}
.input:focus {
  outline: none;
  border-color: #2563eb;
  background-color: #ffffff;
  box-shadow: 0 0 5px rgba(37, 99, 235, 0.3);
}

.btn {
  background-color: #2563eb;
  color: #fff;
  padding: 8px;
  font-size: 1.1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  width: 150px;
  margin: auto;
  margin-bottom: 10px;
  transition: background-color 0.3s ease;
}
.logout-btn {
  font-size: 1rem;
  font-weight: 600;
  padding: 10px 20px;
  border-radius: 8px;
  transition: all 0.2s ease;
  background-color: #1d4ed8;
  float: right;
  color: white;
}

.toggle-checkbox {
  width: 20px;
  height: 20px;
  accent-color: #2563eb;
}

/* فلترة */
.filter-tabs button {
  padding: 6px 14px;
  border-radius: 9999px;
  font-weight: 500;
  border: 1px solid #d1d5db;
  transition: background-color 0.2s;
}
.filter-btn {
  background-color: #f3f4f6;
  color: #1f2937;
}
.active-filter {
  background-color: #2563eb;
  color: white;
}

/* كورسات */
.courses-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 25px;
  margin-top: 20px;
}
.course-card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.card-header {
  margin-bottom: 10px;
}
.course-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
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
.course-description {
  font-size: 14px;
  color: #555;
  line-height: 1.4;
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
.search-bar {
  display: flex;
  justify-content: left;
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
/* Teachers & Questions layout */
.bg-white {
  background-color: #ffffff;
}
.shadow {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}
.rounded-lg {
  border-radius: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
@media (min-width: 768px) {
  .flex {
    display: flex;
  }
  .justify-between {
    justify-content: space-between;
  }
  .items-start {
    align-items: flex-start;
  }
}

/* Ask button */
.bg-blue-600 {
  background-color: #2563eb;
}
.bg-blue-600:hover {
  background-color: #1e40af;
}
.text-white {
  color: #ffffff;
}
.rounded {
  border-radius: 0.25rem;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

/* Question list styling */
.space-y-4 > * + * {
  margin-top: 1rem;
}
.btn11{
  background-color: #0019a7;
}
.space-y-4 li{
  list-style: none;
}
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
.active-tab {
  background-color: #4f46e5; /* Indigo-600 */
  color: white;
}

.inactive-tab {
  background-color: #e5e7eb; /* Gray-200 */
  color: #1f2937; /* Gray-800 */
}

</style>
