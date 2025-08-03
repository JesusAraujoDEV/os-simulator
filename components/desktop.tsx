"use client"

import { useAppContext } from "./app-context"
import DesktopIcon from "./desktop-icon"
import { FileText, Folder, Terminal, Globe, Settings, Activity, Cpu, Calculator, ImageIcon } from "lucide-react"

export default function Desktop() {
  const { windows, openWindow } = useAppContext()

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "file-text":
        return <FileText className="h-10 w-10" />
      case "folder":
        return <Folder className="h-10 w-10" />
      case "terminal":
        return <Terminal className="h-10 w-10" />
      case "globe":
        return <Globe className="h-10 w-10" />
      case "settings":
        return <Settings className="h-10 w-10" />
      case "activity":
        return <Activity className="h-10 w-10" />
      case "cpu":
        return <Cpu className="h-10 w-10" />
      case "calculator":
        return <Calculator className="h-10 w-10" />
      case "image":
        return <ImageIcon className="h-10 w-10" />
      default:
        return <FileText className="h-10 w-10" />
    }
  }

  const handleOpenWindow = (appId: string) => {
    console.log('Attempting to open window:', appId)
    try {
      openWindow(appId)
    } catch (error) {
      console.error('Error opening window:', error)
    }
  }

  return (
    <div className="absolute inset-0 p-4">
      <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] auto-rows-[80px] gap-4">
        {windows.map((app) => (
          <div 
            key={app.id}
            className="relative z-10"
            onClick={() => handleOpenWindow(app.id)}
          >
            <DesktopIcon
              id={app.id}
              title={app.title}
              icon={getIconComponent(app.icon)}
              onClick={() => handleOpenWindow(app.id)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
