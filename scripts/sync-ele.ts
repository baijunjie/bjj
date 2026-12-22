/**
 * 将本仓库的 Nuxt layer 相关代码同步到 ele-nuxt-layers 仓库，包名改为 @elepay-io/*，仓库信息改为目标仓库的
 *
 * 同步范围见 ENTRIES：三个 layer 包（nuxt-layer-basic / nuxt-layer-shadcn-ui / shared）
 * 以及它们安装、lint、发布所依赖的 eslint-config-shared 包和根目录配置。
 * 每个条目下的文件取 `git ls-files --cached --others --exclude-standard`（已跟踪 + 未忽略的新文件，
 * 读工作区内容），按相同路径写入目标仓库，文件内容与路径都经过 rewrite()。
 *
 * 不同步：README.md（目标仓库自有）、.github（CI 由目标仓库自行配置）、
 * packages/eslint-config-node（layer 不依赖）、本脚本，以及 SOURCE_ONLY 列出的文件。
 * 同步后需在目标仓库执行一次 pnpm install，以清理 lockfile 中的孤立条目（见 adaptLockfile()）。
 *
 * mirror 条目以镜像方式更新：源中已不存在的文件在目标中也删除（目标中被 git 忽略的文件不受影响，
 * 如 node_modules、.nuxt）；其余条目只覆盖写入，不删除目标仓库自己加的文件。
 *
 * 冲突检测：目标仓库根目录的 .sync-ele-base 记录上次同步所基于的源提交（base），每次同步成功后
 * 更新为源的 HEAD（随同步结果一起提交到目标仓库）。同步前对每个要写入或删除的文件比较三方：
 * base 时的源内容经同样改写后的结果、目标当前内容、本次要写入的内容。目标当前内容既不等于前者
 * 也不等于后者，说明目标在上次同步后自己改过它（或自己加了、删了它）且没登记在 keep 里，
 * 记为冲突；有冲突时整次同步不写盘，列出冲突文件后退出。处理办法：把目标的改动先合回源仓库，
 * 或登记进 .sync-ele.json 的 keep / merge，或确认可以覆盖后加 --force。
 * pnpm-lock.yaml 由目标的 pnpm install 重新生成，不参与冲突检测。
 *
 * 目标仓库可在根目录放 .sync-ele.json，声明它自有的内容（路径为目标仓库内的路径，按 glob 匹配）：
 *   {
 *     "keep": [ "packages/nuxt-layer-shadcn-ui/app/components/ui/Foo/**" ],
 *     "merge": [ "packages/nuxt-layer-shadcn-ui/i18n/messages/*.json" ]
 *   }
 *   - keep：目标自有的文件，同步时不写入、不删除，也不参与未提交变更检查
 *   - merge：两边都有的 JSON 文件，写入时以源为准深合并，保留目标独有的 key
 *     （源的对象 key 按字母序排列时，合并结果也按字母序排列；数组整体以源为准）
 *
 * 目标已有的 package.json 一律保留目标自己的 version：@elepay-io/* 由目标仓库按自己的版本线发布。
 *
 * 用法: tsx scripts/sync-ele.ts [options]
 *
 * 选项:
 *   --target <dir>   ele-nuxt-layers 仓库路径（默认 ~/Projects/ele-nuxt-layers）
 *   --dry-run        只打印将要发生的变更（冲突标 C），不写盘
 *   --base <commit>  冲突检测用的源提交，覆盖 .sync-ele-base（目标还没有该文件时必须给出）
 *   --force          有冲突、或同步范围内有未提交变更时仍继续（这些变更会被覆盖或删除）
 *
 * 改写规则：
 *   - 根 package.json 的 name 改为目标仓库名（取自目标仓库 origin 的 GitHub 地址）
 *   - package.json 去掉 release，release:bjj 改为发布到 GitHub Packages 的 release:elepay；
 *     包 README 的发布说明随之改为 pnpm release:elepay（源仓库只发布 @bjj/*，@elepay-io/* 由目标仓库发布）
 *   - pnpm-workspace.yaml 加 linkWorkspacePackages: true（见 linkWorkspacePackages()）
 *   - pnpm-lock.yaml 改为链接本地 layer 包、删去未同步包（见 adaptLockfile()）
 *   - @bjj/shared → @elepay-io/frontend-shared，其余 @bjj/* → @elepay-io/*（与 release:elepay 的发布名一致）
 *   - baijunjie.github.io/bjj/ → <owner>.github.io/<repo>/（Storybook 文档地址）
 *   - baijunjie/bjj → <owner>/<repo>（GitHub 仓库地址）
 *   - bjj → ele，保留大小写形式（BJJ → ELE、Bjj → Ele）；前后紧邻字母数字的不改（避免改坏哈希等随机串），
 *     lockfile 的 integrity 行整行不改
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { parseArgs } from 'node:util'

const SOURCE_ROOT = path.resolve(import.meta.dirname, '..')

interface Entry {
  /** 相对仓库根的文件或目录 */
  path: string
  /** 是否删除目标中源已不存在的文件 */
  mirror: boolean
}

const ENTRIES: Entry[] = [
  ...[ 'nuxt-layer-basic', 'nuxt-layer-shadcn-ui', 'shared', 'eslint-config-shared' ]
    .map(name => ({ path: `packages/${name}`, mirror: true })),
  ...[
    '.claude',
    '.husky',
    '.editorconfig',
    '.gitattributes',
    '.gitignore',
    '.lintstagedrc.json',
    '.lintstagedrc.lint-only.json',
    '.lintstagedrc.root.lint-only.mjs',
    '.lintstagedrc.root.mjs',
    'eslint.config.ts',
    'package.json',
    'pnpm-workspace.yaml',
    'pnpm-lock.yaml',
    'scripts/publish.ts',
    'tsconfig.json',
  ].map(file => ({ path: file, mirror: false })),
]

/** 在 ENTRIES 范围内、但只供源仓库使用而不同步的文件（相对仓库根的 glob） */
const SOURCE_ONLY = [ '.claude/skills/topic-delivery/**' ]

const CASE_MAP: Record<string, string> = { bjj: 'ele', BJJ: 'ELE', Bjj: 'Ele' }

interface GitHubRepo { owner: string, name: string }

type Rewrite = (text: string) => string

/** 读取目标仓库 origin 的 GitHub owner/仓库名 */
function readGitHubRepo (repoRoot: string): GitHubRepo {
  const url = git(repoRoot, [ 'remote', 'get-url', 'origin' ]).trim()
  const match = url.match(/github\.com[:/]([^/]+)\/(.+?)(?:\.git)?$/)
  if (!match) throw new Error(`目标仓库 origin 不是 GitHub 地址: ${url}`)
  return { owner: match[1]!, name: match[2]! }
}

function createRewrite (repo: GitHubRepo): Rewrite {
  const rules: Array<[ RegExp, (match: string) => string ]> = [
    [ /@bjj\/shared(?![\w-])/g, () => '@elepay-io/frontend-shared' ],
    [ /@bjj\//g, () => '@elepay-io/' ],
    [ /baijunjie\.github\.io\/bjj\//g, () => `${repo.owner}.github.io/${repo.name}/` ],
    [ /baijunjie\/bjj\b/g, () => `${repo.owner}/${repo.name}` ],
    [ /(?<![a-z0-9])bjj(?![a-z0-9])/gi, match => CASE_MAP[match] ?? 'ele' ],
  ]
  return text => rules.reduce((acc, [ pattern, replacement ]) => acc.replace(pattern, replacement), text)
}

/** 把根 package.json 的 name 改为目标仓库名 */
function renameRootPackage (text: string, repo: GitHubRepo): string {
  return text.replace(/^(\{\s*"name":\s*)"[^"]*"/, `$1"${repo.name}"`)
}

/** 去掉 release，把 release:bjj 改为 release:elepay（包名由之后的 rewrite 改为 @elepay-io/*） */
function toElepayRelease (text: string): string {
  return text
    .replace(/^[ \t]*"release":.*\n/m, '')
    .replace(
      /"release:bjj": "(.*) --token BJJ_NPM_TOKEN"/,
      '"release:elepay": "$1 --token ELEPAY_IO_NPM_TOKEN --registry https://npm.pkg.github.com/"',
    )
}

/** 包 README 的发布说明改为目标仓库的 release:elepay */
function toElepayPublishing (text: string): string {
  return text.replace(/(## Publishing\n\n```bash\n)[\s\S]*?(?=```)/, '$1pnpm release:elepay\n')
}

/**
 * layer 之间用版本范围互相依赖（如 "@bjj/shared": "^0.7"），源仓库从 npm 装已发布的 @bjj/* 包；
 * 改名为 @elepay-io/* 后这些包只在需要鉴权的 GitHub Packages 上，需让 pnpm 用本地 workspace 包满足这些范围。
 */
function linkWorkspacePackages (text: string): string {
  return text.replace(
    /^packages:\n(?:[ \t]+-.*\n)+/m,
    block => `${block}\n# Layers depend on each other by version range; resolve them from the local\n# workspace instead of the registry.\nlinkWorkspacePackages: true\n`,
  )
}

/** 同步的包目录名（packages/<name>） */
const SYNCED_PACKAGES = ENTRIES.filter(entry => entry.mirror).map(entry => path.basename(entry.path))

/**
 * 让 lockfile 与目标仓库一致，锁定的依赖版本与源仓库相同：
 * - layer 之间的版本范围依赖从 registry 上的 @bjj/* 改为链接本地 workspace 包，并删去这些包的 registry 条目
 * - 删去未同步包的 importer
 * 由此留下的孤立条目由目标仓库的 pnpm install 清理。
 */
function adaptLockfile (text: string): string {
  const pkgs = SYNCED_PACKAGES.join('|')
  return text
    .replace(
      new RegExp(`(\\n {6}'@bjj/(${pkgs})':\\n {8}specifier: .*\\n {8}version: )(?!link:).*`, 'g'),
      (_, head: string, name: string) => `${head}link:../${name}`,
    )
    .replace(new RegExp(`\\n {2}'@bjj/(${pkgs})@.*:\\n(?: {4}.*\\n)*`, 'g'), '')
    .replace(/\n {2}packages\/([^/:\n]+):\n(?: {4}.*\n)*/g, (block, name: string) => SYNCED_PACKAGES.includes(name) ? block : '')
}

/** 目标仓库根目录的 .sync-ele.json：目标自有、同步不该覆盖或删除的内容 */
interface TargetConfig {
  keep: string[]
  merge: string[]
}

const TARGET_CONFIG_FILE = '.sync-ele.json'

function readTargetConfig (targetRoot: string): TargetConfig {
  const file = path.join(targetRoot, TARGET_CONFIG_FILE)
  if (!fs.existsSync(file)) return { keep: [], merge: []}
  const { keep = [], merge = []} = JSON.parse(fs.readFileSync(file, 'utf-8')) as Partial<TargetConfig>
  return { keep, merge }
}

function matchesAny (file: string, globs: string[]): boolean {
  return globs.some(glob => path.matchesGlob(file, glob))
}

type Json = null | boolean | number | string | Json[] | {[key: string]: Json }

function isPlainObject (value: Json | undefined): value is {[key: string]: Json } {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 以 source 为准深合并，保留 target 独有的 key；source 的 key 按字母序时结果也按字母序 */
function mergeJson (source: Json, target: Json): Json {
  if (!isPlainObject(source) || !isPlainObject(target)) return source
  const merged: {[key: string]: Json } = {}
  for (const [ key, value ] of Object.entries(source)) {
    merged[key] = key in target ? mergeJson(value, target[key]!) : value
  }
  for (const [ key, value ] of Object.entries(target)) {
    if (!(key in source)) merged[key] = value
  }
  const sourceKeys = Object.keys(source)
  const sorted = sourceKeys.every((key, i) => i === 0 || sourceKeys[i - 1]!.localeCompare(key) <= 0)
  return sorted ? Object.fromEntries(Object.entries(merged).sort(([ a ], [ b ]) => a.localeCompare(b))) : merged
}

/** 合并 JSON 文本；没有目标独有的 key 时原样返回源文本，免得改动格式 */
function mergeJsonText (sourceText: string, targetText: string): string {
  const source = JSON.parse(sourceText) as Json
  const merged = mergeJson(source, JSON.parse(targetText) as Json)
  if (JSON.stringify(merged) === JSON.stringify(source)) return sourceText
  return JSON.stringify(merged, null, 2) + (sourceText.endsWith('\n') ? '\n' : '')
}

const VERSION_LINE = /^ {2}"version": "[^"]*"/m

/** 把源 package.json 的 version 换成目标的，目标没有 version 时原样返回 */
function keepTargetVersion (sourceText: string, targetText: string): string {
  const targetVersion = targetText.match(VERSION_LINE)?.[0]
  return targetVersion ? sourceText.replace(VERSION_LINE, targetVersion) : sourceText
}

/** 按目标现有内容调整要写入的内容：merge 文件做深合并，package.json 保留目标的 version */
function adaptToTarget (destFile: string, content: Buffer, target: Buffer | undefined, config: TargetConfig): Buffer {
  if (!target) return content
  let text = content.toString('utf-8')
  const targetText = target.toString('utf-8')
  if (matchesAny(destFile, config.merge)) text = mergeJsonText(text, targetText)
  if (path.basename(destFile) === 'package.json') text = keepTargetVersion(text, targetText)
  return Buffer.from(text, 'utf-8')
}

interface Context {
  targetRoot: string
  repo: GitHubRepo
  rewrite: Rewrite
  config: TargetConfig
  /** 上次同步所基于的源提交 */
  base: string
}

function transform (file: string, raw: Buffer, { repo, rewrite }: Context): Buffer {
  if (raw.subarray(0, 8000).includes(0)) return raw
  let text = raw.toString('utf-8')
  if (file === 'pnpm-workspace.yaml') text = linkWorkspacePackages(text)
  if (file === 'pnpm-lock.yaml') {
    text = adaptLockfile(text).split('\n').map(line => line.includes('integrity:') ? line : rewrite(line)).join('\n')
  } else if (path.basename(file) === 'package.json') {
    text = rewrite(toElepayRelease(text))
    if (file === 'package.json') text = renameRootPackage(text, repo)
  } else if (path.basename(file) === 'README.md') {
    text = rewrite(toElepayPublishing(text))
  } else {
    text = rewrite(text)
  }
  return Buffer.from(text, 'utf-8')
}

function git (cwd: string, args: string[]): string {
  return execFileSync('git', args, { cwd, encoding: 'utf-8', maxBuffer: 64 * 1024 * 1024 })
}

/** 列出 entry 下已跟踪及未被忽略、且存在于工作区的文件（相对仓库根） */
function listFiles (repoRoot: string, entry: string): string[] {
  return git(repoRoot, [ 'ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', entry ])
    .split('\0')
    .filter(file => file && fs.existsSync(path.join(repoRoot, file)))
}

function removeEmptyDirs (dir: string, stopAt: string): void {
  while (dir.startsWith(stopAt + path.sep) && fs.readdirSync(dir).length === 0) {
    fs.rmdirSync(dir)
    dir = path.dirname(dir)
  }
}

/** 不参与冲突检测的文件：目标的 pnpm install 会重新生成 */
const UNCHECKED_FILES = [ 'pnpm-lock.yaml' ]

interface Op {
  kind: 'A' | 'M' | 'D'
  destFile: string
  /** 写入的内容，删除时为 undefined */
  content?: Buffer
  /** 目标在上次同步后自己改过该文件 */
  conflict: boolean
}

/** 源文件在 base 提交时的内容，不存在时为 undefined */
function readSourceAtBase (base: string, file: string): Buffer | undefined {
  try {
    return execFileSync('git', [ 'show', `${base}:${file}` ], { cwd: SOURCE_ROOT, maxBuffer: 64 * 1024 * 1024, stdio: [ 'ignore', 'pipe', 'ignore' ]})
  } catch {
    return undefined
  }
}

/** base 时同步到 destFile 的内容（经同样的改写与目标调整），base 时没有该文件则为 undefined */
function syncedAtBase (file: string, destFile: string, target: Buffer | undefined, ctx: Context): Buffer | undefined {
  const raw = readSourceAtBase(ctx.base, file)
  return raw && adaptToTarget(destFile, transform(file, raw, ctx), target, ctx.config)
}

/** 按 key 排序序列化，用来比较 merge 文件：深合并会挪动目标独有 key 的位置 */
function canonicalJson (value: Json): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (!isPlainObject(value)) return JSON.stringify(value)
  const entries = Object.keys(value).sort().map(key => `${JSON.stringify(key)}:${canonicalJson(value[key]!)}`)
  return `{${entries.join(',')}}`
}

/** 目标当前内容既不是上次同步的结果，也不是本次要写入的内容 */
function isConflict (destFile: string, target: Buffer | undefined, atBase: Buffer | undefined, next: Buffer | undefined, config: TargetConfig): boolean {
  if (UNCHECKED_FILES.includes(destFile)) return false
  const normalize = matchesAny(destFile, config.merge)
    ? (content: Buffer) => canonicalJson(JSON.parse(content.toString('utf-8')) as Json)
    : (content: Buffer) => content.toString('binary')
  const same = (a?: Buffer, b?: Buffer) => a === undefined || b === undefined ? a === b : normalize(a) === normalize(b)
  return !same(target, atBase) && !same(target, next)
}

function readIfExists (file: string): Buffer | undefined {
  return fs.existsSync(file) ? fs.readFileSync(file) : undefined
}

/** 计算一个条目的同步操作，不写盘；返回未变与目标自有跳过的文件数 */
function planEntry (entry: Entry, ctx: Context, ops: Op[]): { unchanged: number, kept: number } {
  const { targetRoot, rewrite, config } = ctx
  const written = new Set<string>()
  let unchanged = 0
  let kept = 0

  for (const file of listFiles(SOURCE_ROOT, entry.path)) {
    if (matchesAny(file, SOURCE_ONLY)) continue
    const destFile = rewrite(file)
    written.add(destFile)
    if (matchesAny(destFile, config.keep)) {
      kept++
      continue
    }

    const target = readIfExists(path.join(targetRoot, destFile))
    const content = adaptToTarget(destFile, transform(file, fs.readFileSync(path.join(SOURCE_ROOT, file)), ctx), target, config)
    if (target?.equals(content)) {
      unchanged++
      continue
    }
    const conflict = isConflict(destFile, target, syncedAtBase(file, destFile, target, ctx), content, config)
    ops.push({ kind: target ? 'M' : 'A', destFile, content, conflict })
  }

  if (entry.mirror) {
    // base 时源里有、现在已删除的文件，按目标路径索引，用来判断目标里多出来的文件是不是目标自己加的
    const baseFiles = new Map(
      git(SOURCE_ROOT, [ 'ls-tree', '-r', '-z', '--name-only', ctx.base, '--', entry.path ])
        .split('\0')
        .filter(Boolean)
        .map(file => [ rewrite(file), file ]),
    )
    const destEntry = rewrite(entry.path)
    for (const destFile of listFiles(targetRoot, destEntry)) {
      if (written.has(destFile) || matchesAny(destFile, config.keep)) continue
      const target = fs.readFileSync(path.join(targetRoot, destFile))
      const sourceFile = baseFiles.get(destFile)
      const atBase = sourceFile === undefined ? undefined : syncedAtBase(sourceFile, destFile, target, ctx)
      ops.push({ kind: 'D', destFile, conflict: isConflict(destFile, target, atBase, undefined, config) })
    }
  }

  return { unchanged, kept }
}

function applyOp (op: Op, targetRoot: string, destEntry: string | undefined): void {
  const destPath = path.join(targetRoot, op.destFile)
  if (op.content) {
    fs.mkdirSync(path.dirname(destPath), { recursive: true })
    fs.writeFileSync(destPath, op.content)
  } else {
    fs.rmSync(destPath)
    if (destEntry) removeEmptyDirs(path.dirname(destPath), path.join(targetRoot, destEntry))
  }
}

const BASE_FILE = '.sync-ele-base'

/** 冲突检测的基准：--base 优先，其次目标仓库的 .sync-ele-base */
function resolveBase (targetRoot: string, override: string | undefined): string | undefined {
  const ref = override ?? readIfExists(path.join(targetRoot, BASE_FILE))?.toString('utf-8').trim()
  return ref ? git(SOURCE_ROOT, [ 'rev-parse', '--verify', `${ref}^{commit}` ]).trim() : undefined
}

function main (): void {
  const { values } = parseArgs({
    options: {
      'target': { type: 'string', default: path.join(os.homedir(), 'Projects/ele-nuxt-layers') },
      'dry-run': { type: 'boolean', default: false },
      'base': { type: 'string' },
      'force': { type: 'boolean', default: false },
    },
  })
  const targetRoot = path.resolve(values.target!)
  const dryRun = values['dry-run']!
  const force = values.force!

  if (!fs.existsSync(path.join(targetRoot, '.git'))) {
    throw new Error(`目标不是 git 仓库: ${targetRoot}`)
  }
  const repo = readGitHubRepo(targetRoot)
  const rewrite = createRewrite(repo)
  const config = readTargetConfig(targetRoot)
  const base = resolveBase(targetRoot, values.base)
  if (!base) {
    throw new Error(`目标仓库没有 ${BASE_FILE}，用 --base <commit> 指定上次同步所基于的源提交`)
  }

  // 目标自有（keep）的文件同步时不碰，它们的未提交变更不拦同步
  const dirty = git(targetRoot, [ 'status', '--porcelain', '--', ...ENTRIES.map(entry => rewrite(entry.path)) ])
    .split('\n')
    .filter(line => line && !matchesAny(line.slice(3).replace(/^"|"$/g, ''), config.keep))
    .join('\n')
  if (dirty && !force) {
    throw new Error(`同步范围内有未提交变更，提交或丢弃后再同步（或加 --force 覆盖）:\n${dirty}`)
  }

  const head = git(SOURCE_ROOT, [ 'rev-parse', 'HEAD' ]).trim()
  console.info(`${dryRun ? '[dry-run] ' : ''}${SOURCE_ROOT} → ${targetRoot} (${repo.owner}/${repo.name})`)
  console.info(`base ${base.slice(0, 7)} → HEAD ${head.slice(0, 7)}`)

  const ctx: Context = { targetRoot, repo, rewrite, config, base }
  const plan = ENTRIES.map(entry => {
    const ops: Op[] = []
    return { entry, ops, ...planEntry(entry, ctx, ops) }
  })
  const ops = plan.flatMap(({ ops }) => ops)
  for (const op of ops) console.info(`  ${op.conflict ? 'C' : op.kind} ${op.destFile}`)

  const count = (kind: Op['kind']) => ops.filter(op => op.kind === kind).length
  const sum = (key: 'unchanged' | 'kept') => plan.reduce((total, item) => total + item[key], 0)
  console.info(`\n新增 ${count('A')} / 更新 ${count('M')} / 删除 ${count('D')} / 未变 ${sum('unchanged')} / 目标自有跳过 ${sum('kept')}`)

  const conflicts = ops.filter(op => op.conflict)
  if (conflicts.length) {
    const message = `${conflicts.length} 个文件在目标里于上次同步后被改过（标 C）`
    if (!force) {
      throw new Error(`${message}。先把目标的改动合回源仓库，或登记进 ${TARGET_CONFIG_FILE} 的 keep / merge，确认可覆盖后再加 --force`)
    }
    console.warn(`${message}，--force：照常覆盖`)
  }
  if (dryRun) return

  for (const { entry, ops } of plan) {
    for (const op of ops) applyOp(op, targetRoot, entry.mirror ? rewrite(entry.path) : undefined)
  }
  fs.writeFileSync(path.join(targetRoot, BASE_FILE), `${head}\n`)
  const sourceDirty = git(SOURCE_ROOT, [ 'status', '--porcelain', '--', ...ENTRIES.map(entry => entry.path) ])
  if (sourceDirty) {
    console.warn(`源仓库同步范围内有未提交变更，${BASE_FILE} 记为 HEAD，下次同步时这些文件可能报冲突`)
  }
}

try {
  main()
} catch (error) {
  console.error((error as Error).message)
  process.exit(1)
}
