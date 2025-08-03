"use client"

import type React from "react"

import { type ReactNode, useState, useRef, useEffect } from "react"
import { useAppContext } from "./app-context"
import {
  Maximize2,
  Minimize2,
  X,
  FileText,
  Folder,
  Terminal,
  Globe,
  Settings,
  Activity,
  Cpu,
  Calculator,
  ImageIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface WindowProps {
  id: string
  title: string
  icon: string
  isMinimized: boolean
  isMaximized: boolean
  zIndex: number
  position: { x: number; y: number }
  size: { width: number; height: number }
  children: ReactNode
}

export default function Window({
  id,
  title,
  icon,
  isMinimized,
  isMaximized,
  zIndex,
  position,
  size,
  children,
}: WindowProps) {
  const {
    activeWindowId,
    focusWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    updateWindowPosition,
    updateWindowSize,
  } = useAppContext()

  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isResizing, setIsResizing] = useState(false)
  const [resizeDirection, setResizeDirection] = useState<string | null>(null)
  const [resizeStartPos, setResizeStartPos] = useState({ x: 0, y: 0 })
  const [resizeStartSize, setResizeStartSize] = useState({ width: 0, height: 0 })

  const windowRef = useRef<HTMLDivElement>(null)

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case "file-text":
        return <FileText className="h-4 w-4" />
      case "folder":
        return <Folder className="h-4 w-4" />
      case "terminal":
        return <Terminal className="h-4 w-4" />
      case "globe":
        return <Globe className="h-4 w-4" />
      case "settings":
        return <Settings className="h-4 w-4" />
      case "activity":
        return <Activity className="h-4 w-4" />
      case "cpu":
        return <Cpu className="h-4 w-4" />
      case "calculator":
        return <Calculator className="h-4 w-4" />
      case "image":
        return <ImageIcon className="h-4 w-4" />
      default:
        return <FileText className="h-4 w-4" />
    }
  }

  useEffect(() => {
    if (isDragging) {
      const handleMouseMove = (e: MouseEvent) => {
        updateWindowPosition(id, {
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        })
      }

      const handleMouseUp = () => {
        setIsDragging(false)
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)

      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [isDragging, dragOffset, id, updateWindowPosition])

  useEffect(() => {
    if (isResizing) {
      const handleMouseMove = (e: MouseEvent) => {
        let newWidth = size.width
        let newHeight = size.height

        if (resizeDirection?.includes("e")) {
          newWidth = resizeStartSize.width + (e.clientX - resizeStartPos.x)
        }
        if (resizeDirection?.includes("s")) {
          newHeight = resizeStartSize.height + (e.clientY - resizeStartPos.y)
        }
        if (resizeDirection?.includes("w")) {
          const widthDiff = resizeStartPos.x - e.clientX
          newWidth = resizeStartSize.width + widthDiff
          updateWindowPosition(id, {
            x: position.x - widthDiff,
            y: position.y,
          })
        }
        if (resizeDirection?.includes("n")) {
          const heightDiff = resizeStartPos.y - e.clientY
          newHeight = resizeStartSize.height + heightDiff
          updateWindowPosition(id, {
            x: position.x,
            y: position.y - heightDiff,
          })
        }

        // Enforce minimum size
        newWidth = Math.max(newWidth, 300)
        newHeight = Math.max(newHeight, 200)

        updateWindowSize(id, { width: newWidth, height: newHeight })
      }

      const handleMouseUp = () => {
        setIsResizing(false)
        setResizeDirection(null)
      }

      document.addEventListener("mousemove", handleMouseMove)
      document.addEventListener("mouseup", handleMouseUp)

      return () => {
        document.removeEventListener("mousemove", handleMouseMove)
        document.removeEventListener("mouseup", handleMouseUp)
      }
    }
  }, [
    isResizing,
    resizeDirection,
    resizeStartPos,
    resizeStartSize,
    id,
    position,
    size,
    updateWindowPosition,
    updateWindowSize,
  ])

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    focusWindow(id)
  }

  const handleTitleBarMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation()
    focusWindow(id)

    if (!isMaximized) {
      setIsDragging(true)
      setDragOffset({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      })
    }
  }

  const startResize = (e: React.MouseEvent, direction: string) => {
    e.stopPropagation()
    e.preventDefault()
    focusWindow(id)

    if (!isMaximized) {
      setIsResizing(true)
      setResizeDirection(direction)
      setResizeStartPos({ x: e.clientX, y: e.clientY })
      setResizeStartSize({ width: size.width, height: size.height })
    }
  }

  if (isMinimized) {
    return null
  }

  const windowStyle = isMaximized
    ? {
        top: 0,
        left: 0,
        width: "100%",
        height: "calc(100% - 48px)", // Account for taskbar
        zIndex,
      }
    : {
        top: `${position.y}px`,
        left: `${position.x}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
        zIndex,
      }

  return (
    <div
      ref={windowRef}
      className={`absolute bg-gray-800 rounded-lg shadow-xl overflow-hidden flex flex-col ${
        activeWindowId === id ? "ring-2 ring-blue-500" : ""
      }`}
      style={windowStyle}
      onMouseDown={handleMouseDown}
    >
      {/* Title bar */}
      <div
        className="h-9 bg-gray-900 flex items-center px-3 cursor-move"
        onMouseDown={handleTitleBarMouseDown}
        onDoubleClick={() => (isMaximized ? restoreWindow(id) : maximizeWindow(id))}
      >
        <div className="flex items-center gap-2 flex-1">
          {getIconComponent(icon)}
          <span className="text-sm font-medium text-white truncate">{title}</span>
        </div>
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full"
            onClick={(e) => {
              e.stopPropagation()
              minimizeWindow(id)
            }}
          >
            <Minimize2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-gray-300 hover:text-white hover:bg-gray-700 rounded-full"
            onClick={(e) => {
              e.stopPropagation()
              isMaximized ? restoreWindow(id) : maximizeWindow(id)
            }}
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-gray-300 hover:text-white hover:bg-red-600 rounded-full"
            onClick={(e) => {
              e.stopPropagation()
              closeWindow(id)
            }}
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Window content */}
      <div className="flex-1 overflow-auto bg-gray-800 text-white">{children}</div>

      {/* Resize handles (only when not maximized) */}
      {!isMaximized && (
        <>
          <div className="absolute top-0 left-0 w-3 h-3 cursor-nw-resize" onMouseDown={(e) => startResize(e, "nw")} />
          <div className="absolute top-0 right-0 w-3 h-3 cursor-ne-resize" onMouseDown={(e) => startResize(e, "ne")} />
          <div
            className="absolute bottom-0 left-0 w-3 h-3 cursor-sw-resize"
            onMouseDown={(e) => startResize(e, "sw")}
          />
          <div
            className="absolute bottom-0 right-0 w-3 h-3 cursor-se-resize"
            onMouseDown={(e) => startResize(e, "se")}
          />
          <div className="absolute top-0 left-3 right-3 h-1 cursor-n-resize" onMouseDown={(e) => startResize(e, "n")} />
          <div
            className="absolute bottom-0 left-3 right-3 h-1 cursor-s-resize"
            onMouseDown={(e) => startResize(e, "s")}
          />
          <div
            className="absolute left-0 top-3 bottom-3 w-1 cursor-w-resize"
            onMouseDown={(e) => startResize(e, "w")}
          />
          <div
            className="absolute right-0 top-3 bottom-3 w-1 cursor-e-resize"
            onMouseDown={(e) => startResize(e, "e")}
          />
        </>
      )}
    </div>
  )
}
