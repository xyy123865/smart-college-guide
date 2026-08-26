import { createHash } from 'node:crypto'
import { readdirSync, statSync, writeFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'

const projectRoot = process.cwd()
const publicRoot = resolve(projectRoot, 'public/materials/files/course-guide-fall')
const outputPath = resolve(projectRoot, 'app/data/courseGuideFallFiles.json')

const collections = [
  { id: 'college-english-1', label: '大学英语 I', courseSlugs: ['automation-1520111', 'artificial-intelligence-1520111'] },
  { id: 'sports-1', label: '体育 I', courseSlugs: ['automation-1101011', 'artificial-intelligence-1101011'] },
  { id: 'calculus-1', label: '高等数学 BI / BII', courseSlugs: ['automation-1001103', 'artificial-intelligence-1001103', 'automation-1001104', 'artificial-intelligence-1001104'] },
  { id: 'c-programming-1', label: 'C 语言程序设计', courseSlugs: ['automation-c0601120'] },
  { id: 'automation-introduction', label: '自动化专业导论', courseSlugs: ['automation-2402003'] }
]

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    return entry.isDirectory() ? listFiles(path) : [path]
  })
}

function hrefFor(path) {
  const segments = relative(resolve(projectRoot, 'public'), path).split(sep).map(encodeURIComponent)
  return `/${segments.join('/')}`
}

const manifest = collections.map((collection) => {
  const root = resolve(publicRoot, collection.id)
  const files = listFiles(root)
    .filter(path => !path.toLowerCase().endsWith('.tmp'))
    .sort((left, right) => left.localeCompare(right, 'zh-CN', { numeric: true }))
    .map((path) => {
      const relativePath = relative(root, path).split(sep).join('/')
      const name = relativePath.split('/').at(-1) ?? relativePath
      return {
        id: createHash('sha1').update(path).digest('hex').slice(0, 12),
        name,
        relativePath,
        href: hrefFor(path),
        size: statSync(path).size,
        extension: name.split('.').at(-1)?.toLowerCase() ?? 'file',
        previewKind: name.toLowerCase().endsWith('.pdf')
          ? 'pdf'
          : name.toLowerCase().endsWith('.docx')
            ? 'office'
            : ['jpg', 'jpeg', 'png', 'webp'].some(extension => name.toLowerCase().endsWith(`.${extension}`))
              ? 'image'
              : 'unsupported'
      }
    })

  return {
    ...collection,
    fileCount: files.length,
    sourceBytes: files.reduce((sum, file) => sum + file.size, 0),
    sourcePath: `local://course-guide-fall/${collection.id}`,
    files
  }
})

writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
console.log(`Wrote ${manifest.reduce((sum, collection) => sum + collection.fileCount, 0)} files to ${outputPath}`)
