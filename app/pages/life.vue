<script setup lang="ts">
import { GraduationCap, MapPinned } from '@lucide/vue'

useSeoMeta({ title: '生活指南', description: '新生指南与校区生存指南。' })

const sections = [
  { title: '新生指南', description: '入校与安全、宿舍、电脑、校园生活和校内设施。', to: '/guides', icon: GraduationCap },
  { title: '校区生存指南', description: '江宁校区与金坛校区的实用信息。', to: '/campus', icon: MapPinned }
]
</script>

<template>
  <div class="outline-page">
    <PageHeading title="生活指南" description="把入校后的生活问题，整理成可以直接查找的指南。" />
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
