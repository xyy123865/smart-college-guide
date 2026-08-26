<script setup lang="ts">
import { ArrowLeft, Download, ExternalLink, FileText } from '@lucide/vue'
import { courseEncyclopediaBySlug, type CourseEncyclopediaEntry, type CoursePlacement } from '~/data/courseEncyclopedia'
import { courseMaterials, type CourseMaterial } from '~/data/courseMaterials'

const route = useRoute()
const course = computed(() => courseEncyclopediaBySlug.get(String(route.params.slug)))

if (!course.value) throw createError({ statusCode: 404, statusMessage: '课程不存在' })

useSeoMeta({
  title: () => course.value?.title,
  description: () => course.value?.description
})

const typeLabel = (type: CourseEncyclopediaEntry['type']) => type === 'required' ? '必修' : '选修'

const termLabel = (placement: CoursePlacement) => {
  const grade = ['一', '二', '三', '四'][placement.year - 1]
  if (placement.semester === 3) return `${placement.majorName} · 大${grade}短学期`
  return `${placement.majorName} · 大${grade}${placement.semester === 1 ? '上' : '下'}`
}

const courseTone = computed(() => {
  const item = course.value
  if (!item) return ''
  if (item.type === 'elective') return 'course-tone-elective'
  if (item.categories.includes('实践教育课')) return 'course-tone-practice'
  if (item.categories.some(category => category.includes('专业'))) return 'course-tone-major'
  if (item.categories.includes('大类平台课')) return 'course-tone-platform'
  return 'course-tone-foundation'
})

const materials = computed<CourseMaterial[]>(() =>
  course.value ? (courseMaterials[course.value.slug] ?? []) : []
)

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KiB', 'MiB', 'GiB']
  let value = bytes / 1024
  let unit = units[0]
  for (let index = 1; index < units.length && value >= 1024; index += 1) {
    value /= 1024
    unit = units[index]
  }
  return `${value.toFixed(value >= 10 ? 1 : 2)} ${unit}`
}
</script>

<template>
  <main v-if="course" class="course-detail-page">
    <div class="course-detail-wrap page-wrap">
      <NuxtLink to="/courses" class="course-detail-back">
        <ArrowLeft :size="18" aria-hidden="true" />
        返回课程百科
      </NuxtLink>

      <header class="course-detail-header" :class="courseTone">
        <div class="course-detail-title">
          <h1>{{ course.title }}</h1>
          <p>{{ course.description }}</p>
        </div>

        <div class="course-detail-meta">
          <span>{{ course.credits }} 学分</span>
          <span>{{ typeLabel(course.type) }}</span>
          <span v-for="category in course.categories" :key="category">{{ category }}</span>
        </div>

        <div class="course-detail-terms">
          <span v-for="placement in course.placements" :key="`${placement.major}-${placement.year}-${placement.semester}`">
            {{ termLabel(placement) }}
          </span>
        </div>
      </header>

      <div class="course-detail-sections">
        <section class="course-advice-section" aria-labelledby="course-advice-title">
          <h2 id="course-advice-title">学长学姐的建议</h2>
          <ol>
            <li v-for="(item, index) in course.advice" :key="item">
              <span>{{ String(index + 1).padStart(2, '0') }}</span>
              <p>{{ item }}</p>
            </li>
          </ol>
        </section>
      </div>

      <section class="course-materials-section" aria-labelledby="course-materials-title">
        <div class="course-materials-heading">
          <div>
            <span class="course-section-kicker">04 / 课程资料</span>
            <h2 id="course-materials-title">课程资料</h2>
          </div>
          <span class="course-materials-count">{{ materials.length }} 份资料</span>
        </div>

        <p v-if="!materials.length" class="course-materials-empty">
          当前课程暂未收录资料，后续会持续补充。
        </p>

        <ul v-else class="course-material-list">
          <li v-for="material in materials" :key="material.id" class="course-material-item">
            <div class="course-material-icon" aria-hidden="true">
              <FileText :size="20" />
            </div>
            <div class="course-material-info">
              <strong :title="material.name">{{ material.name }}</strong>
              <span>{{ material.extension.toUpperCase() }} · {{ formatFileSize(material.size) }}</span>
            </div>
            <div class="course-material-actions">
              <a :href="material.href" target="_blank" rel="noreferrer">
                <ExternalLink :size="16" aria-hidden="true" />
                预览
              </a>
              <a :href="material.href" download>
                <Download :size="16" aria-hidden="true" />
                下载
              </a>
            </div>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
