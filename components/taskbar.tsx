"use client"

import { useAppContext } from "./app-context"
import {
  FileText,
  Folder,
  Terminal,
  Globe,
  Settings,
  LayoutGrid,
  Activity,
  Cpu,
  Calculator,
  ImageIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export default function Taskbar() {
  const { windows, openWindow, activeWindowId } = useAppContext()
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false)

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "file-text":
        return <FileText className="h-5 w-5" />
      case "folder":
        return <Folder className="h-5 w-5" />
      case "terminal":
        return <Terminal className="h-5 w-5" />
      case "globe":
        return <Globe className="h-5 w-5" />
      case "settings":
        return <Settings className="h-5 w-5" />
      case "activity":
        return <Activity className="h-5 w-5" />
      case "cpu":
        return <Cpu className="h-5 w-5" />
      case "calculator":
        return <Calculator className="h-5 w-5" />
      case "image":
        return <ImageIcon className="h-5 w-5" />
      default:
        return <FileText className="h-5 w-5" />
    }
  }

  const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })

  return (
    <div className="h-12 bg-gray-800 border-t border-gray-700 flex items-center px-2 z-50">
      <DropdownMenu open={isStartMenuOpen} onOpenChange={setIsStartMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full">
            <LayoutGrid className="h-5 w-5 text-white" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56 bg-gray-800 border-gray-700 text-white">
          {windows.map((app) => (
            <DropdownMenuItem
              key={app.id}
              className="flex items-center gap-2 py-2 cursor-pointer"
              onClick={() => {
                openWindow(app.id)
                setIsStartMenuOpen(false)
              }}
            >
              {getIconComponent(app.icon)}
              <span>{app.title}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="flex-1 flex items-center justify-center gap-1 px-2">
        {windows
          .filter((w) => w.isOpen)
          .map((app) => (
            <Button
              key={app.id}
              variant={activeWindowId === app.id ? "secondary" : "ghost"}
              className="h-10 flex items-center gap-2 px-3"
              onClick={() => openWindow(app.id)}
            >
              {getIconComponent(app.icon)}
              <span className="text-xs font-medium text-white">{app.title}</span>
            </Button>
          ))}
      </div>

      <div className="text-white text-sm px-3">{currentTime}</div>
    </div>
  )
}
