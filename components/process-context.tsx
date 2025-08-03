"use client"

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react"
import { useResourceContext } from "./resource-context"
import { useAppContext } from "./app-context"

export type ProcessState = "ready" | "running" | "waiting" | "blocked" | "terminated"

export type Process = {
  id: number
  name: string
  state: ProcessState
  priority: number
  cpuUsage: number
  memoryUsage: number
  startTime: number
  runTime: number
  quantum: number
  quantumRemaining: number
  waitingFor?: string
  blockedBy?: number
  windowId?: string
}

type SchedulingAlgorithm = "round-robin" | "priority" | "fcfs" | "sjf"

type ProcessContextType = {
  processes: Process[]
  activeProcessId: number | null
  schedulingAlgorithm: SchedulingAlgorithm
  quantumSize: number
  createProcess: (name: string, priority?: number, memoryUsage?: number, windowId?: string) => number
  terminateProcess: (id: number) => void
  blockProcess: (id: number, reason: string) => void
  unblockProcess: (id: number) => void
  setProcessPriority: (id: number, priority: number) => void
  setSchedulingAlgorithm: (algorithm: SchedulingAlgorithm) => void
  setQuantumSize: (size: number) => void
}

const ProcessContext = createContext<ProcessContextType | undefined>(undefined)

// Initial system processes
const initialProcesses: Process[] = [
  {
    id: 1,
    name: "System",
    state: "running",
    priority: 10,
    cpuUsage: 5,
    memoryUsage: 1024,
    startTime: Date.now() - 3600000,
    runTime: 3600,
    quantum: 4,
    quantumRemaining: 4,
  }
]

export function ProcessProvider({ children }: { children: ReactNode }) {
  const [processes, setProcesses] = useState<Process[]>(initialProcesses)
  const [nextProcessId, setNextProcessId] = useState(2)
  const [activeProcessId, setActiveProcessId] = useState<number | null>(1)
  const [schedulingAlgorithm, setSchedulingAlgorithm] = useState<SchedulingAlgorithm>("round-robin")
  const [quantumSize, setQuantumSize] = useState(4)
  const [tick, setTick] = useState(0)

  const { updateResourceUsage } = useResourceContext()
  const { windows, activeWindowId } = useAppContext()

  // Sync with window state
  useEffect(() => {
    setProcesses(prev => {
      const updatedProcesses = [...prev]
      let hasChanges = false

      // Update existing processes based on window state
      updatedProcesses.forEach(process => {
        if (process.windowId) {
          const window = windows.find(w => w.id === process.windowId)
          let newState = process.state
          let newCpuUsage = process.cpuUsage

          if (!window || !window.isOpen) {
            newState = "terminated"
            newCpuUsage = 0
          } else if (window.isMinimized) {
            newState = "waiting"
            newCpuUsage = Math.min(process.cpuUsage, 5)
          } else if (window.id === activeWindowId) {
            newState = "running"
            newCpuUsage = Math.min(100, process.cpuUsage + Math.random() * 5)
          } else {
            newState = "ready"
            newCpuUsage = Math.max(1, process.cpuUsage - Math.random() * 3)
          }

          if (newState !== process.state || Math.abs(newCpuUsage - process.cpuUsage) > 0.1) {
            process.state = newState
            process.cpuUsage = newCpuUsage
            hasChanges = true
          }
        }
      })

      return hasChanges ? updatedProcesses : prev
    })
  }, [windows, activeWindowId])

  // Process scheduling logic
  useEffect(() => {
    const interval = setInterval(() => {
      setTick(prev => prev + 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Update process stats
  useEffect(() => {
    setProcesses(prev => {
      let hasChanges = false
      const updated = prev.map(process => {
        if (process.state === "running" || process.state === "ready") {
          hasChanges = true
          return {
            ...process,
            runTime: process.runTime + 1,
            quantumRemaining: process.state === "running" 
              ? Math.max(0, process.quantumRemaining - 1) 
              : process.quantumRemaining
          }
        }
        return process
      })
      return hasChanges ? updated : prev
    })
  }, [tick])

  const createProcess = useCallback((name: string, priority = 5, memoryUsage = 256, windowId?: string): number => {
    const newProcessId = nextProcessId
    setNextProcessId(prev => prev + 1)

    setProcesses(prev => [
      ...prev,
      {
        id: newProcessId,
        name,
        state: "ready",
        priority,
        cpuUsage: 0,
        memoryUsage,
        startTime: Date.now(),
        runTime: 0,
        quantum: quantumSize,
        quantumRemaining: quantumSize,
        windowId
      }
    ])

    return newProcessId
  }, [nextProcessId, quantumSize])

  const terminateProcess = useCallback((id: number) => {
    setProcesses(prev => {
      const processIndex = prev.findIndex(p => p.id === id)
      if (processIndex === -1) return prev

      const updatedProcesses = [...prev]
      updatedProcesses[processIndex] = {
        ...updatedProcesses[processIndex],
        state: "terminated",
        cpuUsage: 0
      }

      return updatedProcesses
    })
  }, [])

  const blockProcess = useCallback((id: number, reason: string) => {
    setProcesses(prev => {
      const processIndex = prev.findIndex(p => p.id === id)
      if (processIndex === -1) return prev

      const updatedProcesses = [...prev]
      updatedProcesses[processIndex] = {
        ...updatedProcesses[processIndex],
        state: "blocked",
        cpuUsage: 0,
        waitingFor: reason
      }

      return updatedProcesses
    })
  }, [])

  const unblockProcess = useCallback((id: number) => {
    setProcesses(prev => {
      const processIndex = prev.findIndex(p => p.id === id)
      if (processIndex === -1) return prev

      const updatedProcesses = [...prev]
      updatedProcesses[processIndex] = {
        ...updatedProcesses[processIndex],
        state: "ready",
        waitingFor: undefined,
        blockedBy: undefined
      }

      return updatedProcesses
    })
  }, [])

  const setProcessPriority = useCallback((id: number, priority: number) => {
    setProcesses(prev => {
      const processIndex = prev.findIndex(p => p.id === id)
      if (processIndex === -1) return prev

      const updatedProcesses = [...prev]
      updatedProcesses[processIndex] = {
        ...updatedProcesses[processIndex],
        priority
      }

      return updatedProcesses
    })
  }, [])

  return (
    <ProcessContext.Provider
      value={{
        processes,
        activeProcessId,
        schedulingAlgorithm,
        quantumSize,
        createProcess,
        terminateProcess,
        blockProcess,
        unblockProcess,
        setProcessPriority,
        setSchedulingAlgorithm,
        setQuantumSize,
      }}
    >
      {children}
    </ProcessContext.Provider>
  )
}

export function useProcessContext() {
  const context = useContext(ProcessContext)
  if (context === undefined) {
    throw new Error("useProcessContext must be used within a ProcessProvider")
  }
  return context
}
