"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type AppWindow = {
  id: string
  title: string
  icon: string
  component: string
  isOpen: boolean
  isMinimized: boolean
  isMaximized: boolean
  zIndex: number
  position: { x: number; y: number }
  size: { width: number; height: number }
}

type AppContextType = {
  windows: AppWindow[]
  activeWindowId: string | null
  openWindow: (appId: string) => void
  closeWindow: (id: string) => void
  minimizeWindow: (id: string) => void
  maximizeWindow: (id: string) => void
  restoreWindow: (id: string) => void
  focusWindow: (id: string) => void
  updateWindowPosition: (id: string, position: { x: number; y: number }) => void
  updateWindowSize: (id: string, size: { width: number; height: number }) => void
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const DEFAULT_APPS = [
  {
    id: "file-explorer",
    title: "File Explorer",
    icon: "folder",
    component: "FileExplorer",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 50, y: 50 },
    size: { width: 600, height: 400 },
  },
  {
    id: "text-editor",
    title: "Text Editor",
    icon: "file-text",
    component: "TextEditor",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 100, y: 100 },
    size: { width: 500, height: 400 },
  },
  {
    id: "terminal",
    title: "Terminal",
    icon: "terminal",
    component: "Terminal",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 150, y: 150 },
    size: { width: 600, height: 350 },
  },
  {
    id: "browser",
    title: "Web Browser",
    icon: "globe",
    component: "Browser",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 200, y: 200 },
    size: { width: 800, height: 500 },
  },
  {
    id: "settings",
    title: "Settings",
    icon: "settings",
    component: "Settings",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 250, y: 250 },
    size: { width: 500, height: 400 },
  },
  {
    id: "resource-monitor",
    title: "Resource Monitor",
    icon: "activity",
    component: "ResourceMonitor",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 300, y: 300 },
    size: { width: 700, height: 500 },
  },
  {
    id: "process-manager",
    title: "Process Manager",
    icon: "cpu",
    component: "ProcessManager",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 350, y: 350 },
    size: { width: 700, height: 500 },
  },
  {
    id: "calculator",
    title: "Calculator",
    icon: "calculator",
    component: "Calculator",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 400, y: 400 },
    size: { width: 300, height: 400 },
  },
  {
    id: "image-viewer",
    title: "Image Viewer",
    icon: "image",
    component: "ImageViewer",
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 0,
    position: { x: 450, y: 450 },
    size: { width: 600, height: 500 },
  },
]

export function AppProvider({ children }: { children: ReactNode }) {
  const [windows, setWindows] = useState<AppWindow[]>(DEFAULT_APPS)
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null)
  const [nextZIndex, setNextZIndex] = useState(1)

  const openWindow = (appId: string) => {
    console.log('Opening window with ID:', appId)
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === appId)

      if (appIndex !== -1) {
        // Si la ventana está minimizada, restaurarla
        if (newWindows[appIndex].isOpen && newWindows[appIndex].isMinimized) {
          newWindows[appIndex].isMinimized = false
        }
        // Si la ventana no está abierta, abrirla
        if (!newWindows[appIndex].isOpen) {
          newWindows[appIndex].isOpen = true
        }
        
        // Asegurarse de que la ventana esté al frente
        newWindows[appIndex].zIndex = nextZIndex
        setNextZIndex((prev) => prev + 1)
        setActiveWindowId(appId)
      }

      return newWindows
    })
  }

  const closeWindow = (id: string) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].isOpen = false
        newWindows[appIndex].isMinimized = false
        newWindows[appIndex].isMaximized = false
      }

      // Set active window to the highest z-index open window
      const openWindows = newWindows.filter((w) => w.isOpen && !w.isMinimized)
      if (openWindows.length > 0) {
        const highestWindow = openWindows.reduce((prev, current) => (prev.zIndex > current.zIndex ? prev : current))
        setActiveWindowId(highestWindow.id)
      } else {
        setActiveWindowId(null)
      }

      return newWindows
    })
  }

  const minimizeWindow = (id: string) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].isMinimized = true
      }

      // Set active window to the highest z-index open window
      const openWindows = newWindows.filter((w) => w.isOpen && !w.isMinimized)
      if (openWindows.length > 0) {
        const highestWindow = openWindows.reduce((prev, current) => (prev.zIndex > current.zIndex ? prev : current))
        setActiveWindowId(highestWindow.id)
      } else {
        setActiveWindowId(null)
      }

      return newWindows
    })
  }

  const maximizeWindow = (id: string) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].isMaximized = true
        newWindows[appIndex].zIndex = nextZIndex
        setNextZIndex(nextZIndex + 1)
        setActiveWindowId(id)
      }

      return newWindows
    })
  }

  const restoreWindow = (id: string) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].isMaximized = false
        newWindows[appIndex].zIndex = nextZIndex
        setNextZIndex(nextZIndex + 1)
        setActiveWindowId(id)
      }

      return newWindows
    })
  }

  const focusWindow = (id: string) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].zIndex = nextZIndex
        setNextZIndex(nextZIndex + 1)
        setActiveWindowId(id)
      }

      return newWindows
    })
  }

  const updateWindowPosition = (id: string, position: { x: number; y: number }) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].position = position
      }

      return newWindows
    })
  }

  const updateWindowSize = (id: string, size: { width: number; height: number }) => {
    setWindows((prev) => {
      const newWindows = [...prev]
      const appIndex = newWindows.findIndex((app) => app.id === id)

      if (appIndex !== -1) {
        newWindows[appIndex].size = size
      }

      return newWindows
    })
  }

  return (
    <AppContext.Provider
      value={{
        windows,
        activeWindowId,
        openWindow,
        closeWindow,
        minimizeWindow,
        maximizeWindow,
        restoreWindow,
        focusWindow,
        updateWindowPosition,
        updateWindowSize,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useAppContext() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider")
  }
  return context
}
