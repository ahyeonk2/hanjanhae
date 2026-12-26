// 한잔해: 화면 위에 떠 있는 투명 창 하나와 메뉴바 아이콘 하나
const { app, BrowserWindow, Menu, Tray, nativeImage, ipcMain, screen } = require('electron')
const path = require('path')
const mac = process.platform === 'darwin'
let win, tray, shown = true, size = 2, display

if (!app.requestSingleInstanceLock()) app.quit()
app.on('second-instance', () => show(true))
if (mac) app.dock.hide()

const send = (cmd, v) => win && !win.isDestroyed() && win.webContents.send('cmd', cmd, v)
const through = v => win.setIgnoreMouseEvents(v, { forward: true })

function create () {
  display = screen.getPrimaryDisplay()
  win = new BrowserWindow({
    ...display.workArea, show: false, frame: false, transparent: true, backgroundColor: '#00000000', hasShadow: false,
    resizable: false, movable: false, minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true,
    alwaysOnTop: true, focusable: false, acceptFirstMouse: true, enableLargerThanScreen: true,
    ...(mac ? { type: 'panel' } : {}),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), backgroundThrottling: false }
  })
  win.setAlwaysOnTop(true, 'floating')
  if (mac) win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true, skipTransformProcessType: true })
  through(true)
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', e => e.preventDefault())
  win.webContents.on('render-process-gone', () => { through(true); win.reload() })
  win.loadFile('index.html')
  win.once('ready-to-show', () => win.showInactive())
}

function show (v) { shown = v; if (!win) return; if (v) win.showInactive(); else { through(true); win.hide() } send('show', v); menu() }

function menu () {
  if (!tray) return
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: shown ? '숨기기' : '보이기', click: () => show(!shown) },
    { label: '크기', submenu: [['작게', 1.5], ['보통', 2], ['크게', 3]].map(([label, v]) => ({ label, type: 'radio', checked: size === v, click: () => { size = v; send('size', v) } })) },
    { label: '그래픽 조정', click: () => { show(true); send('gfx') } },
    { label: '배치 바꾸기', click: () => { show(true); send('layout') } },
    { type: 'separator' },
    { label: '데모', submenu: [
      { label: '지금 한 잔 받기', click: () => { show(true); send('pour') } },
      { label: '모르는 사이 채워두기', click: () => send('quiet') },
      { label: '처음부터 다시', click: () => send('reset') }
    ] },
    { type: 'separator' },
    { label: '종료', click: () => app.quit() }
  ]))
}

ipcMain.on('solid', (_, v) => through(!v))
ipcMain.on('size', (_, v) => { size = v; menu() })
// 글을 쓰는 동안에만 키보드를 받고, 끝나면 하던 앱에 돌려준다
ipcMain.on('focus', (_, v) => {
  if (v) { win.setFocusable(true); win.focus(); win.webContents.focus() } else if (win.isFocusable()) {
    win.blur(); win.setFocusable(false); if (shown) { win.showInactive(); win.setAlwaysOnTop(true, 'floating') }
  }
})
ipcMain.handle('drop', () => {
  const p = screen.getCursorScreenPoint(), d = screen.getDisplayNearestPoint(p)
  if (d.id === display.id) return null
  display = d; win.setBounds(d.workArea)
  return { x: p.x - d.workArea.x, y: p.y - d.workArea.y }
})

app.whenReady().then(() => {
  create()
  const icon = nativeImage.createFromPath(path.join(__dirname, 'trayTemplate.png')); icon.setTemplateImage(true)
  tray = new Tray(icon); tray.setToolTip('한잔해'); menu()
  const refit = () => { display = screen.getAllDisplays().find(d => d.id === display.id) || screen.getPrimaryDisplay(); win.setBounds(display.workArea) }
  for (const e of ['display-metrics-changed', 'display-removed', 'display-added']) screen.on(e, refit)
})
app.on('window-all-closed', () => app.quit())
