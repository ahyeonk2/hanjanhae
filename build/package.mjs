// 맥 앱을 만든다. 사용법: npm run package -- arm64 x64
import { packager } from '@electron/packager'
import { execFileSync as run } from 'node:child_process'
import { existsSync, mkdirSync, renameSync, rmSync, symlinkSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const version = process.env.APP_VERSION || require('../package.json').version
const archs = process.argv.slice(2)
if (!archs.length) archs.push(process.arch)
mkdirSync('release', { recursive: true })

for (const arch of archs) {
  const [dir] = await packager({
    dir: 'app', name: 'Hanjanhae', platform: 'darwin', arch, out: 'out', overwrite: true, asar: true, prune: false,
    electronVersion: require('electron/package.json').version,
    icon: 'build/icon.icns', appBundleId: 'app.hanjanhae.desktop', appVersion: version,
    // Dock 대신 메뉴바에만 보이는 앱
    extendInfo: { LSUIElement: true, CFBundleDisplayName: '한잔해' }
  })
  const root = `out/dmg-${arch}`
  rmSync(root, { recursive: true, force: true }); mkdirSync(root)
  const app = `${root}/한잔해.app`
  renameSync(`${dir}/Hanjanhae.app`, app)
  if (process.platform !== 'darwin') { console.log(`${app} (서명과 dmg는 맥에서만 만들어져요)`); continue }
  run('codesign', ['--force', '--deep', '--sign', '-', app], { stdio: 'inherit' })
  run('codesign', ['--verify', '--deep', '--strict', app], { stdio: 'inherit' })
  symlinkSync('/Applications', `${root}/Applications`)
  const dmg = `release/Hanjanhae-mac-${arch === 'arm64' ? 'apple-silicon' : 'intel'}.dmg`
  if (existsSync(dmg)) rmSync(dmg)
  run('hdiutil', ['create', '-volname', 'Hanjanhae', '-srcfolder', root, '-ov', '-format', 'UDZO', dmg], { stdio: 'inherit' })
}
