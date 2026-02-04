import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.mount('#app')

// Electron 预加载脚本
if (window.require) {
  const { ipcRenderer } = window.require('electron')
  window.electron = {
    send: (channel, data) => {
      ipcRenderer.send(channel, data)
    },
    on: (channel, callback) => {
      ipcRenderer.on(channel, (event, data) => {
        callback(data)
      })
    }
  }
}