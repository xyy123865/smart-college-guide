<script setup lang="ts">
import { MessagesSquare, Send, Trash2 } from '@lucide/vue'
type Post = { id: number, nickname: string, content: string, createdAt: string }
const nickname = ref('')
const content = ref('')
const posts = ref<Post[]>([])
const loading = ref(true)
const submitting = ref(false)
const error = ref('')
const success = ref('')
const loadPosts = async () => {
  loading.value = true
  try { posts.value = (await $fetch<{ posts: Post[] }>('/api/forum/posts')).posts } catch { error.value = '留言服务暂时不可用，请稍后再试。' } finally { loading.value = false }
}
const submit = async () => {
  error.value = ''; success.value = ''
  if (!nickname.value.trim() || !content.value.trim()) { error.value = '请填写昵称和留言内容。'; return }
  submitting.value = true
  try { await $fetch('/api/forum/posts', { method: 'POST', body: { nickname: nickname.value, content: content.value } }); content.value = ''; success.value = '留言已发布，谢谢你的分享！'; await loadPosts() } catch (e: any) { error.value = e?.data?.error ?? '发布失败，请稍后再试。' } finally { submitting.value = false }
}
const formatDate = (value: string) => new Date(`${value.replace(' ', 'T')}Z`).toLocaleString('zh-CN', { dateStyle: 'medium', timeStyle: 'short' })
onMounted(loadPosts)
useSeoMeta({ title: '学生论坛', description: '学生交流、建议与经验分享论坛。' })
</script>
<template>
  <div><PageHeading title="学生论坛" description="欢迎同学们留言交流、分享经验和提出建议。" /><main class="forum-page page-wrap"><section class="forum-notice"><MessagesSquare :size="27" /><div><strong>欢迎畅所欲言</strong><p>可以分享学习经验、校园生活和改进建议。请使用文明用语，不发布个人隐私、广告或攻击性内容，一起打造良好的论坛氛围。</p></div></section><section class="forum-compose"><h2>发布留言</h2><div class="forum-fields"><input v-model="nickname" maxlength="32" placeholder="你的昵称"><textarea v-model="content" maxlength="1000" rows="4" placeholder="写下你的想法或建议（最多 1000 字）"></textarea></div><div class="forum-compose-footer"><span>{{ content.length }} / 1000</span><button class="button button-primary" type="button" :disabled="submitting" @click="submit"><Send :size="17" />{{ submitting ? '发布中…' : '发布留言' }}</button></div><p v-if="error" class="forum-message error">{{ error }}</p><p v-if="success" class="forum-message success">{{ success }}</p></section><section class="forum-list"><div class="forum-list-heading"><h2>大家的留言</h2><span>{{ posts.length }} 条</span></div><p v-if="loading" class="forum-empty">正在加载留言…</p><p v-else-if="!posts.length" class="forum-empty">还没有留言，欢迎成为第一个分享的人。</p><article v-for="post in posts" v-else :key="post.id" class="forum-post"><header><strong>{{ post.nickname }}</strong><time>{{ formatDate(post.createdAt) }}</time></header><p>{{ post.content }}</p></article></section></main></div>
</template>
