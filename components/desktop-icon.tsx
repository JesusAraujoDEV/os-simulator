"use client"

import type { ReactNode } from "react"

interface DesktopIconProps {
  id: string
  title: string
  icon: ReactNode
  onClick: () => void
}

export default function DesktopIcon({ id, title, icon, onClick }: DesktopIconProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    console.log('Icon clicked:', id)
    onClick()
  }

  return (
    <div
      className="flex flex-col items-center justify-center cursor-pointer p-2 rounded hover:bg-white/10 transition-colors select-none"
      onClick={handleClick}
      onDoubleClick={handleClick}
    >
      <div className="mb-1 text-white">{icon}</div>
      <div className="text-xs text-center text-white font-medium max-w-[70px] truncate">{title}</div>
    </div>
  )
}
