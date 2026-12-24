const { contextBridge: c, ipcRenderer: r } = require('electron')
c.exposeInMainWorld('desk', {
  solid: v => r.send('solid', !!v),
  focus: v => r.send('focus', !!v),
  size: v => r.send('size', Number(v)),
  drop: () => r.invoke('drop'),
  on: f => r.on('cmd', (_, cmd, v) => f(cmd, v))
})
