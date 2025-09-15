import { createRouter, createWebHistory } from 'vue-router'

import Home from '../views/Home.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'

import CourseDetail from '../views/CourseDetail.vue'
import Course from '../views/Cources.vue'

import Profile from '../views/Profile.vue'
import LessonView from '../views/LessonView.vue'
import TeacherDashboard from '../views/taecher/TeacherDashboard.vue'
import AdminDashboard from '../views/admin/AdminDashboard.vue'


const routes = [
  { path: '/', name: 'Home', component: Home },
  { path: '/login', name: 'Login', component: Login },
  { path: '/register', name: 'Register', component: Register },
 
  { path: '/courses/:id', name: 'CourseDetail', component: CourseDetail, props: true },
  { path: '/profile', name: 'Profile', component: Profile },

  { path: '/lessons/:id', name: 'LessonView', component: LessonView },
 
  
  { path:'/teacher', name:'Teacher', component: TeacherDashboard },
  { path:'/admin', name:'Admin', component: AdminDashboard },

  { path:'/Course', name:'Course', component: Course },



]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router