<script setup lang="ts">
import { BookOpen, Trophy } from '@lucide/vue'

useSeoMeta({ title: '学习指南', description: '课程百科与竞赛指南。' })

const sections = [
  { title: '课程百科', description: '查看课程性质、学分、课程建议与课程资料。', to: '/courses', icon: BookOpen },
  { title: '竞赛指南', description: '了解竞赛方向、准备方式和适合自己的参赛路径。', to: '/competitions', icon: Trophy }
]
</script>

<template>
  <div class="outline-page">
    <PageHeading title="学习指南" description="从课程学习到竞赛准备，按你的目标找到对应入口。" />
    <main class="outline-card-grid page-wrap">
      <NuxtLink v-for="section in sections" :key="section.to" class="outline-card" :to="section.to">
        <component :is="section.icon" :size="24" aria-hidden="true" />
        <div>
          <h2>{{ section.title }}</h2>
          <p>{{ section.description }}</p>
        </div>
      </NuxtLink>
    </main>
  </div>
</template>
