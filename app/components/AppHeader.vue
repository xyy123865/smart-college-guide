<script setup lang="ts">
import { ChevronDown, Menu, Moon, Search, Sun, X } from '@lucide/vue'
const route = useRoute()
const colorMode = useColorMode()
const searchOpen = useSearch()
const menuOpen = ref(false)
type NavGroup = { label: string, to: string, children?: Array<{ label: string, to: string }> }
const navGroups: NavGroup[] = [
  { label: '首页', to: '/' },
  { label: '序言', to: '/guides/reference/序言' },
  { label: '学习指南', to: '/study', children: [{ label: '课程百科', to: '/courses' }, { label: '竞赛指南', to: '/competitions' }] },
  { label: '第二课堂', to: '/second-class', children: [{ label: '学时与 PU 口袋校园', to: '/guides/reference/学时与%20pu%20口袋校园' }] },
  { label: '保研', to: '/postgraduate' },
  { label: '主要奖学金', to: '/scholarships', children: [{ label: '主要奖学金', to: '/guides/reference/主要奖学金' }] },
  { label: '转专业', to: '/major-change', children: [{ label: '转专业', to: '/guides/reference/转专业与分流' }] },
  { label: '生活指南', to: '/life', children: [{ label: '新生指南', to: '/guides' }, { label: '校区生存指南', to: '/campus' }] },
  { label: '学生论坛', to: '/community' }
]
const openGroups = ref<Record<string, boolean>>({ '/study': true, '/second-class': true, '/scholarships': true, '/major-change': true, '/life': true })
watch(() => route.fullPath, () => { menuOpen.value = false; for (const group of navGroups) if (group.children?.some(child => route.path === child.to || route.path.startsWith(`${child.to}/`))) openGroups.value[group.to] = true }, { immediate: true })
function toggleGroup(path: string) { openGroups.value[path] = !openGroups.value[path] }
function toggleColorMode() { colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark' }
</script>
<template>
  <header class="site-header">
    <div class="header-inner">
      <NuxtLink class="brand" to="/" aria-label="人工智能与自动化学院不完全指南首页"><span class="brand-crest" aria-hidden="true"><img src="/branding/college-logo.png" alt="" width="600" height="80"></span><span class="brand-name">人工智能与自动化学院<span>不完全指南</span></span></NuxtLink>
      <div class="header-actions">
        <button class="icon-button search-button" type="button" aria-label="打开搜索" @click="searchOpen = true"><Search :size="19" /><kbd>⌘K</kbd></button>
        <button class="icon-button" type="button" aria-label="切换深色模式" @click="toggleColorMode"><Sun v-if="colorMode.value === 'dark'" :size="19" /><Moon v-else :size="19" /></button>
        <button class="icon-button mobile-menu-button" type="button" :aria-expanded="menuOpen" aria-label="打开目录" @click="menuOpen = !menuOpen"><X v-if="menuOpen" :size="21" /><Menu v-else :size="21" /></button>
      </div>
    </div>
    <nav class="sidebar-nav" aria-label="主目录">
      <div v-for="group in navGroups" :key="group.to" class="sidebar-group"><NuxtLink v-if="!group.children" class="sidebar-root-link" :to="group.to">{{ group.label }}</NuxtLink><button v-else class="sidebar-root-button" type="button" :aria-expanded="openGroups[group.to]" @click="toggleGroup(group.to)"><span>{{ group.label }}</span><ChevronDown :size="18" /></button><div v-if="group.children" v-show="openGroups[group.to]" class="sidebar-children"><NuxtLink v-for="child in group.children" :key="child.to" :to="child.to">{{ child.label }}</NuxtLink></div></div>
    </nav>
    <nav v-if="menuOpen" class="mobile-nav" aria-label="移动端目录"><div v-for="group in navGroups" :key="group.to" class="mobile-nav-group"><NuxtLink v-if="!group.children" :to="group.to">{{ group.label }}</NuxtLink><button v-else type="button" :aria-expanded="openGroups[group.to]" @click="toggleGroup(group.to)"><span>{{ group.label }}</span><ChevronDown :size="17" /></button><NuxtLink v-for="child in group.children ?? []" v-show="openGroups[group.to]" :key="child.to" :to="child.to" class="mobile-nav-child">{{ child.label }}</NuxtLink></div></nav>
  </header>
</template>
