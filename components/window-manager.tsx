"use client"

import { useAppContext, type AppWindow } from "./app-context"
import { useProcessContext } from "./process-context"
import Window from "./window"
import FileExplorer from "./apps/file-explorer"
import TextEditor from "./apps/text-editor"
import Terminal from "./apps/terminal"
import Browser from "./apps/browser"
import Settings from "./apps/settings"
import ResourceMonitor from "./apps/resource-monitor"
import ProcessManager from "./apps/process-manager"
import Calculator from "./apps/calculator"
import ImageViewer from "./apps/image-viewer"
import { useEffect, useRef } from "react"

export default function WindowManager() {
  const { windows } = useAppContext()
  const { processes, createProcess, terminateProcess } = useProcessContext()
  const processedWindows = useRef<Set<string>>(new Set())

  // Sync windows with processes
  useEffect(() => {
    const currentWindows = new Set(windows.map(w => w.id))
    
    // Handle closed windows
    processedWindows.current.forEach(windowId => {
      if (!currentWindows.has(windowId)) {
        const process = processes.find(p => p.windowId === windowId)
        if (process) {
          terminateProcess(process.id)
        }
        processedWindows.current.delete(windowId)
      }
    })

    // Handle new windows
    windows.forEach(window => {
      if (window.isOpen && !processedWindows.current.has(window.id)) {
        createProcess(window.title, 5, 512, window.id)
        processedWindows.current.add(window.id)
      }
    })
  }, [windows, processes, createProcess, terminateProcess])

  const getAppComponent = (window: AppWindow) => {
    switch (window.component) {
      case "FileExplorer":
        return <FileExplorer />
      case "TextEditor":
        return <TextEditor />
      case "Terminal":
        return <Terminal />
      case "Browser":
        return <Browser />
      case "Settings":
        return <Settings />
      case "ResourceMonitor":
        return <ResourceMonitor />
      case "ProcessManager":
        return <ProcessManager />
      case "Calculator":
        return <Calculator />
      case "ImageViewer":
        return <ImageViewer />
      default:
        return <div>App not found</div>
    }
  }

  return (
    <div className="absolute inset-0">
      {windows
        .filter((window) => window.isOpen)
        .map((window) => (
          <Window
            key={window.id}
            id={window.id}
            title={window.title}
            icon={window.icon}
            isMinimized={window.isMinimized}
            isMaximized={window.isMaximized}
            zIndex={window.zIndex}
            position={window.position}
            size={window.size}
          >
            {getAppComponent(window)}
          </Window>
        ))}
    </div>
  )
}
