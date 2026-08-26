<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
useSeoMeta({ title: '首页', description: '人工智能与自动化学院不完全指南。' })
</script>
<template>
  <main class="landing-page">
    <section class="landing-hero" aria-labelledby="landing-title">
      <img class="landing-photo" src="/branding/college-hero.jpg" alt="人工智能与自动化学院楼宇">
      <div class="landing-photo-shade" aria-hidden="true" />
      <header class="landing-topbar">
        <div class="landing-brand"><img src="/branding/college-emblem.jpg" alt="人工智能与自动化学院院徽"><span>河海大学人工智能与自动化学院</span></div>
        <span class="landing-topbar-label">学生共建 · 非官方项目</span>
      </header>
      <div class="landing-copy">
        <span class="landing-season">人工智能与自动化学院不完全指南</span>
        <h1 id="landing-title">人工智能与自动化学院</h1>
        <p>一份汇集课程资料、学习经验、校园生活、竞赛指南与保研规划的不完全指南，助力智能院学子减少迷茫，高效成长。</p>
        <NuxtLink class="landing-enter" to="/study">点击进入 <ArrowRight :size="19" aria-hidden="true" /></NuxtLink>
      </div>
      <div class="landing-caption"><span>COLLEGE OF ARTIFICIAL INTELLIGENCE AND AUTOMATION</span><span>河海大学 · 智能院学生共建</span></div>
    </section>
  </main>
</template>
