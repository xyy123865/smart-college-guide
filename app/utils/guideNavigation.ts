export type GuideNavigationSource = {
  title: string
  slug: string
  path: string
  stem: string
  category: string
  order: number
}

export type GuideNavigationItem = GuideNavigationSource & {
  label: string
  depth: number
  role: 'overview' | 'article'
}

export type GuideNavigationGroup = {
  title: string
  items: GuideNavigationItem[]
}

export type GuideNavigationSection = {
  title: string
  overview?: GuideNavigationItem
  groups: GuideNavigationGroup[]
}

export function guidePathFromStem(stem: string) {
  return `/${stem}`
}

type BlueprintItem = string | {
  slug: string
  label?: string
  depth?: number
  role?: GuideNavigationItem['role']
}

type BlueprintSection = {
  title: string
  overview?: BlueprintItem
  groups: Array<{
    title: string
    items: BlueprintItem[]
  }>
}

const blueprint: BlueprintSection[] = [
  {
    title: '新生指南',
    groups: [
      { title: '入校与安全', items: ['legacy-6f190987961c2d', 'legacy-b5c05e569cdb87', 'legacy-1ff27b6d1f4601'] },
      { title: '宿舍生活', items: ['legacy-21b348eba8eb6b'] },
      { title: '电脑与设备', items: ['legacy-d60163ec1f5a9f'] },
      { title: '校园生活', items: ['legacy-335c25963e8288', 'legacy-90051e6b7d7cac', 'legacy-289c62148f6ddd'] }
    ]
  }
]
/*
  {
    title: '新生准备',
    overview: { slug: 'legacy-f5e8f7e6b17a55', label: '新生指南概览', role: 'overview' },
    groups: [
      {
        title: '入校与安全',
        items: [
          'prepare-before-arrival',
          'legacy-6f190987961c2d',
          'legacy-b5c05e569cdb87',
          'legacy-9428e86bef4c65',
          'legacy-1ff27b6d1f4601',
          'legacy-335c25963e8288'
        ]
      },
      {
        title: '宿舍生活',
        items: [
          { slug: 'legacy-21b348eba8eb6b', label: '宿舍概览', role: 'overview' },
          { slug: 'legacy-7f5670a9f058c6', depth: 1 },
          { slug: 'legacy-85f9324c074ebc', depth: 1 },
          { slug: 'legacy-70b310326bf603', depth: 1 }
        ]
      },
      {
        title: '电脑与设备',
        items: [
          'choose-a-laptop',
          { slug: 'legacy-d60163ec1f5a9f', label: '电脑选择概览', role: 'overview' },
          { slug: 'legacy-05b159d25aba54', depth: 1 },
          { slug: 'legacy-746731934ab88a', depth: 1 }
        ]
      }
    ]
  },
  {
    title: '校园生活',
    overview: { slug: 'legacy-b2e22396795fca', label: '校园生活概览', role: 'overview' },
    groups: [
      {
        title: '日常与活动',
        items: [
          'legacy-90051e6b7d7cac',
          'legacy-289c62148f6ddd',
          'legacy-ec075629f9c902',
          'legacy-1b91672782f97d',
          'legacy-bb2e10288596ae'
        ]
      },
    ]
  },
  {
    title: '校内设施',
    overview: { slug: 'legacy-211a0b46d4f66f', label: '校内设施概览', role: 'overview' },
    groups: [
      {
        title: '地点与服务',
        items: [
          'legacy-821daf22502af7',
          'legacy-cf1c095daf0991',
          'legacy-eafed12c0dded9',
          'legacy-01256fb33a02bd'
        ]
      }
    ]
  },
  {
    title: '学习与发展',
    overview: { slug: 'legacy-fe5c5bd0604cdd', label: '学习与发展概览', role: 'overview' },
    groups: [
      {
        title: '成长选择',
        items: [
          'legacy-acbda1511b7798',
          'legacy-5c9ff183762726',
          'legacy-4d5e2498e4f95b',
          'legacy-4a6feecd49bfb9',
          'legacy-a1780873551107',
          'legacy-195bca7de80e30',
          'legacy-3f4085a63b0ede'
        ]
      },
      {
        title: '竞赛',
        items: [
          'legacy-beeecb2cc13559',
          'legacy-e4815192b62774',
          'legacy-c057bf5ba244b6',
          'legacy-299c15427f10a1'
        ]
      }
    ]
  }
]
*/

function materializeItem(
  source: BlueprintItem,
  guideBySlug: Map<string, GuideNavigationSource>,
  consumed: Set<string>
) {
  const definition = typeof source === 'string' ? { slug: source } : source
  const guide = guideBySlug.get(definition.slug)
  if (!guide) return undefined

  consumed.add(guide.slug)
  return {
    ...guide,
    label: definition.label ?? guide.title,
    depth: definition.depth ?? 0,
    role: definition.role ?? 'article'
  } satisfies GuideNavigationItem
}

export function buildGuideNavigation(guides: GuideNavigationSource[]) {
  const normalizedGuides = guides.map((guide) => ({
    ...guide,
    path: guidePathFromStem(guide.stem)
  }))
  const guideBySlug = new Map(normalizedGuides.map((guide) => [guide.slug, guide]))
  const consumed = new Set<string>()

  const sections = blueprint.map((section) => {
    const overview = section.overview
      ? materializeItem(section.overview, guideBySlug, consumed)
      : undefined
    const groups = section.groups
      .map((group) => ({
        title: group.title,
        items: group.items
          .map((item) => materializeItem(item, guideBySlug, consumed))
          .filter((item): item is GuideNavigationItem => Boolean(item))
      }))
      .filter((group) => group.items.length > 0)

    return { ...section, overview, groups }
  }).filter((section) => section.overview || section.groups.length > 0)

  return sections
}
