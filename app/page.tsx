"use client"
import Desktop from "@/components/desktop"
import Taskbar from "@/components/taskbar"
import WindowManager from "@/components/window-manager"
import { AppProvider } from "@/components/app-context"
import { ResourceProvider } from "@/components/resource-context"
import { ProcessProvider } from "@/components/process-context"
import { FileSystemProvider } from "@/components/filesystem-context"

export default function Home() {
  return (
    <ResourceProvider>
      <AppProvider>
        <FileSystemProvider>
          <ProcessProvider>
            <div className="h-screen w-screen overflow-hidden bg-green-900 flex flex-col">
              <div className="flex-1 relative overflow-hidden">
                <Desktop />
                <WindowManager />
              </div>
              <Taskbar />
            </div>
          </ProcessProvider>
        </FileSystemProvider>
      </AppProvider>
    </ResourceProvider>
  )
}
