<template>
  <div class="lesson-page max-w-4xl mx-auto p-6">
    <h1 class="lesson-title text-2xl font-bold mb-4">{{ lesson.title }}</h1>

    <div class="video-container mb-6 flex justify-center items-center">
      <!-- فيديو يوتيوب -->
      <iframe
        v-if="isYouTube && youtubeId"
        class="lesson-video"
        :src="`https://www.youtube.com/embed/${youtubeId}`"
        frameborder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>

      <!-- فيديو مباشر -->
      <video
        v-else-if="isDirectVideo"
        class="lesson-video"
        controls
      >
        <source :src="lesson.video_path" />
        Your browser does not support the video tag.
      </video>

      <!-- رسالة عند عدم وجود فيديو -->
      <p v-else>Video not available for this lesson.</p>
    </div>

    <div class="lesson-duration text-sm text-gray-600">
      Duration: {{ lesson.duration }} minutes
      <br />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api';

const route = useRoute();
const lesson = ref({});

// دالة استخراج YouTube ID
const extractYouTubeId = (url) => {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === 'youtu.be') {
      return urlObj.pathname.slice(1);
    }
    if (
      urlObj.hostname === 'www.youtube.com' ||
      urlObj.hostname === 'youtube.com'
    ) {
      return urlObj.searchParams.get('v');
    }
    return null;
  } catch {
    return null;
  }
};

// معرفة إذا الفيديو من يوتيوب
const isYouTube = computed(() => {
  if (!lesson.value.video_path) return false;
  const url = lesson.value.video_path;
  return url.includes('youtube.com') || url.includes('youtu.be');
});

// استخراج الـ ID لو يوتيوب
const youtubeId = computed(() => {
  if (!lesson.value.video_path) return null;
  return extractYouTubeId(lesson.value.video_path);
});

// معرفة إذا الفيديو ملف مباشر (أنواع شائعة)
const isDirectVideo = computed(() => {
  if (!lesson.value.video_path) return false;
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov'];
  return videoExtensions.some(ext =>
    lesson.value.video_path.toLowerCase().endsWith(ext)
  );
});

const fetchLesson = async () => {
  try {
    const res = await api.get(`/api/lessons/${route.params.id}`);
    lesson.value = res.data;
  } catch (error) {
    console.error('Failed to fetch lesson:', error);
  }
};

onMounted(() => {
  fetchLesson();
});
</script>

<style scoped>
.lesson-page {
  padding: 24px;
  max-width: 960px;
  margin: 0 auto;
  background-color: #fafafa;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.lesson-title {
  font-size: 2rem;
  font-weight: 700;
  color: #111827;
  margin-bottom: 1.5rem;
  text-align: center;
}

.lesson-video {
  width: 80%;
  max-width: 800px;
  aspect-ratio: 16 / 9;
  border-radius: 16px;
  background-color: #f3f4f6;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 1rem;
  border: none;
}

.lesson-duration {
  font-size: 0.875rem;
  font-weight: 500;
  color: #6b7280;
  text-align: center;
  word-break: break-word;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.video-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
}
</style>
