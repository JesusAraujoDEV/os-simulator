"use client"

import { createContext, useContext, useState, useEffect, type ReactNode, useRef } from "react"

export type ResourceData = {
  cpu: {
    usage: number
    cores: number[]
  }
  memory: {
    total: number
    used: number
    free: number
    processes: { id: number; name: string; usage: number }[]
  }
  disk: {
    total: number
    used: number
    free: number
    readSpeed: number
    writeSpeed: number
    operations: { type: "read" | "write"; size: number; path: string }[]
  }
  network: {
    upload: number
    download: number
    connections: number
  }
  history: {
    timestamp: number
    cpu: number
    memory: number
    disk: number
    network: { upload: number; download: number }
  }[]
}

type ResourceContextType = {
  resources: ResourceData
  updateResourceUsage: (processId: number, cpuDelta: number, memoryDelta: number) => void
  allocateMemory: (processId: number, size: number) => boolean
  freeMemory: (processId: number, size: number) => void
  diskOperation: (type: "read" | "write", size: number, path: string) => void
}

const ResourceContext = createContext<ResourceContextType | undefined>(undefined)

// Initial resource state
const initialResources: ResourceData = {
  cpu: {
    usage: 15,
    cores: [10, 20, 15, 12, 18, 22, 14, 16],
  },
  memory: {
    total: 16384, // 16 GB in MB
    used: 4096, // 4 GB in MB
    free: 12288, // 12 GB in MB
    processes: [
      { id: 1, name: "System", usage: 1024 },
      { id: 2, name: "Browser", usage: 1536 },
      { id: 3, name: "Terminal", usage: 256 },
      { id: 4, name: "File Explorer", usage: 512 },
      { id: 5, name: "Text Editor", usage: 384 },
      { id: 6, name: "Background Services", usage: 384 },
    ],
  },
  disk: {
    total: 512000, // 500 GB in MB
    used: 256000, // 250 GB in MB
    free: 256000, // 250 GB in MB
    readSpeed: 120, // MB/s
    writeSpeed: 80, // MB/s
    operations: [],
  },
  network: {
    upload: 0.5, // MB/s
    download: 2.3, // MB/s
    connections: 12,
  },
  history: Array.from({ length: 60 }, (_, i) => ({
    timestamp: Date.now() - (59 - i) * 1000,
    cpu: 10 + Math.random() * 20,
    memory: 3500 + Math.random() * 1000,
    disk: 250000 + Math.random() * 10000,
    network: {
      upload: Math.random() * 1,
      download: 1 + Math.random() * 3,
    },
  })),
}

export function ResourceProvider({ children }: { children: ReactNode }) {
  const [resources, setResources] = useState<ResourceData>(initialResources)
  const updateDebounceTimeout = useRef<NodeJS.Timeout | null>(null)

  // Simulate resource usage changes
  useEffect(() => {
    const interval = setInterval(() => {
      setResources((prev) => {
        // Random CPU fluctuation
        const newCpuUsage = Math.max(5, Math.min(95, prev.cpu.usage + (Math.random() * 10 - 5)))

        // Random core usage fluctuation
        const newCores = prev.cpu.cores.map((core) => Math.max(5, Math.min(95, core + (Math.random() * 10 - 5))))

        // Random memory fluctuation
        const memoryDelta = Math.floor(Math.random() * 200 - 100)
        const newMemoryUsed = Math.max(1024, Math.min(prev.memory.total - 1024, prev.memory.used + memoryDelta))

        // Random network fluctuation
        const newUpload = Math.max(0.1, Math.min(10, prev.network.upload + (Math.random() * 0.4 - 0.2)))
        const newDownload = Math.max(0.5, Math.min(20, prev.network.download + (Math.random() * 1 - 0.5)))

        // Add new history point
        const newHistory = [
          ...prev.history.slice(1),
          {
            timestamp: Date.now(),
            cpu: newCpuUsage,
            memory: newMemoryUsed,
            disk: prev.disk.used,
            network: {
              upload: newUpload,
              download: newDownload,
            },
          },
        ]

        return {
          ...prev,
          cpu: {
            usage: newCpuUsage,
            cores: newCores,
          },
          memory: {
            ...prev.memory,
            used: newMemoryUsed,
            free: prev.memory.total - newMemoryUsed,
          },
          network: {
            ...prev.network,
            upload: newUpload,
            download: newDownload,
          },
          history: newHistory,
        }
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Update resource usage for a specific process
  const updateResourceUsage = (processId: number, cpuDelta: number, memoryDelta: number) => {
    // Debounce the updates to prevent too many state changes
    if (updateDebounceTimeout.current) {
      clearTimeout(updateDebounceTimeout.current)
    }

    updateDebounceTimeout.current = setTimeout(() => {
      setResources((prev) => {
        // Find the process
        const processIndex = prev.memory.processes.findIndex((p) => p.id === processId)
        if (processIndex === -1) return prev

        // Update process memory usage
        const updatedProcesses = [...prev.memory.processes]
        const newProcessMemory = Math.max(0, updatedProcesses[processIndex].usage + memoryDelta)
        updatedProcesses[processIndex] = {
          ...updatedProcesses[processIndex],
          usage: newProcessMemory,
        }

        // Calculate new total memory usage
        const newTotalMemoryUsed = updatedProcesses.reduce((sum, p) => sum + p.usage, 0)

        // Update CPU usage (simplified)
        const newCpuUsage = Math.max(5, Math.min(95, prev.cpu.usage + cpuDelta))

        return {
          ...prev,
          cpu: {
            ...prev.cpu,
            usage: newCpuUsage,
          },
          memory: {
            ...prev.memory,
            used: newTotalMemoryUsed,
            free: prev.memory.total - newTotalMemoryUsed,
            processes: updatedProcesses,
          },
        }
      })
    }, 100) // Debounce for 100ms
  }

  // Allocate memory for a process
  const allocateMemory = (processId: number, size: number): boolean => {
    let success = false

    setResources((prev) => {
      // Check if enough memory is available
      if (size > prev.memory.free) {
        success = false
        return prev
      }

      // Find the process
      const processIndex = prev.memory.processes.findIndex((p) => p.id === processId)
      const updatedProcesses = [...prev.memory.processes]

      if (processIndex === -1) {
        // Process doesn't exist, create it
        updatedProcesses.push({
          id: processId,
          name: `Process ${processId}`,
          usage: size,
        })
      } else {
        // Update existing process
        updatedProcesses[processIndex] = {
          ...updatedProcesses[processIndex],
          usage: updatedProcesses[processIndex].usage + size,
        }
      }

      // Calculate new total memory usage
      const newTotalMemoryUsed = updatedProcesses.reduce((sum, p) => sum + p.usage, 0)

      success = true
      return {
        ...prev,
        memory: {
          ...prev.memory,
          used: newTotalMemoryUsed,
          free: prev.memory.total - newTotalMemoryUsed,
          processes: updatedProcesses,
        },
      }
    })

    return success
  }

  // Free memory for a process
  const freeMemory = (processId: number, size: number) => {
    setResources((prev) => {
      // Find the process
      const processIndex = prev.memory.processes.findIndex((p) => p.id === processId)
      if (processIndex === -1) return prev

      // Update process memory usage
      const updatedProcesses = [...prev.memory.processes]
      const newProcessMemory = Math.max(0, updatedProcesses[processIndex].usage - size)

      if (newProcessMemory === 0) {
        // Remove process if memory usage is 0
        updatedProcesses.splice(processIndex, 1)
      } else {
        updatedProcesses[processIndex] = {
          ...updatedProcesses[processIndex],
          usage: newProcessMemory,
        }
      }

      // Calculate new total memory usage
      const newTotalMemoryUsed = updatedProcesses.reduce((sum, p) => sum + p.usage, 0)

      return {
        ...prev,
        memory: {
          ...prev.memory,
          used: newTotalMemoryUsed,
          free: prev.memory.total - newTotalMemoryUsed,
          processes: updatedProcesses,
        },
      }
    })
  }

  // Simulate disk operation
  const diskOperation = (type: "read" | "write", size: number, path: string) => {
    setResources((prev) => {
      // Add operation to history
      const operations = [...prev.disk.operations, { type, size, path }].slice(-20)

      // Update disk usage if it's a write operation
      let newUsed = prev.disk.used
      let newFree = prev.disk.free

      if (type === "write") {
        newUsed = Math.min(prev.disk.total, prev.disk.used + size)
        newFree = prev.disk.total - newUsed
      }

      return {
        ...prev,
        disk: {
          ...prev.disk,
          used: newUsed,
          free: newFree,
          operations,
        },
      }
    })
  }

  useEffect(() => {
    return () => {
      if (updateDebounceTimeout.current) {
        clearTimeout(updateDebounceTimeout.current)
      }
    }
  }, [])

  return (
    <ResourceContext.Provider
      value={{
        resources,
        updateResourceUsage,
        allocateMemory,
        freeMemory,
        diskOperation,
      }}
    >
      {children}
    </ResourceContext.Provider>
  )
}

export function useResourceContext() {
  const context = useContext(ResourceContext)
  if (context === undefined) {
    throw new Error("useResourceContext must be used within a ResourceProvider")
  }
  return context
}
