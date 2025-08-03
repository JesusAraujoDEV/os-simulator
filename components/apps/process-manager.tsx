"use client"

import { useProcessContext, type Process } from "@/components/process-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Cpu, Play, Square, AlertCircle, Clock } from "lucide-react"
import { useState } from "react"

export default function ProcessManager() {
  const {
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
  } = useProcessContext()

  const [newProcessName, setNewProcessName] = useState("New Process")
  const [selectedProcessId, setSelectedProcessId] = useState<number | null>(null)
  const selectedProcess = selectedProcessId ? processes.find((p) => p.id === selectedProcessId) : null

  const handleCreateProcess = () => {
    if (newProcessName.trim()) {
      createProcess(newProcessName, Math.floor(Math.random() * 10) + 1)
      setNewProcessName("New Process")
    }
  }

  const getStateColor = (state: string) => {
    switch (state) {
      case "running":
        return "text-green-500"
      case "ready":
        return "text-blue-500"
      case "waiting":
        return "text-yellow-500"
      case "blocked":
        return "text-red-500"
      case "terminated":
        return "text-gray-500"
      default:
        return "text-gray-400"
    }
  }

  const getStateIcon = (state: string) => {
    switch (state) {
      case "running":
        return <Play className="h-4 w-4 text-green-500" />
      case "ready":
        return <Clock className="h-4 w-4 text-blue-500" />
      case "waiting":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "blocked":
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case "terminated":
        return <Square className="h-4 w-4 text-gray-500" />
      default:
        return null
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-900 text-white p-4 overflow-auto">
      <h1 className="text-xl font-bold mb-4 flex items-center">
        <Cpu className="mr-2 h-5 w-5" /> Process Manager
      </h1>

      <Tabs defaultValue="processes" className="flex-1">
        <TabsList className="grid grid-cols-3 mb-4">
          <TabsTrigger value="processes">Processes</TabsTrigger>
          <TabsTrigger value="scheduling">Scheduling</TabsTrigger>
          <TabsTrigger value="visualization">Visualization</TabsTrigger>
        </TabsList>

        <TabsContent value="processes" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={newProcessName}
                onChange={(e) => setNewProcessName(e.target.value)}
                className="bg-gray-800 border border-gray-700 rounded px-3 py-1 text-sm"
                placeholder="Process name"
              />
              <Button size="sm" onClick={handleCreateProcess}>
                Create Process
              </Button>
            </div>
            <div className="text-sm text-gray-400">
              {processes.filter((p) => p.state === "running" || p.state === "ready").length} Active Processes
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
            <div className="grid grid-cols-12 gap-2 p-3 border-b border-gray-700 text-xs font-medium text-gray-400">
              <div className="col-span-1">PID</div>
              <div className="col-span-3">Name</div>
              <div className="col-span-2">State</div>
              <div className="col-span-1">Priority</div>
              <div className="col-span-1">CPU</div>
              <div className="col-span-1">Memory</div>
              <div className="col-span-1">Quantum</div>
              <div className="col-span-2">Actions</div>
            </div>
            <div className="max-h-[400px] overflow-y-auto">
              {processes.map((process) => (
                <div
                  key={process.id}
                  className={`grid grid-cols-12 gap-2 p-3 text-sm border-b border-gray-700 hover:bg-gray-700 cursor-pointer ${
                    process.id === activeProcessId ? "bg-gray-700" : ""
                  }`}
                  onClick={() => setSelectedProcessId(process.id)}
                >
                  <div className="col-span-1">{process.id}</div>
                  <div className="col-span-3 truncate">{process.name}</div>
                  <div className={`col-span-2 flex items-center ${getStateColor(process.state)}`}>
                    {getStateIcon(process.state)}
                    <span className="ml-1 capitalize">{process.state}</span>
                  </div>
                  <div className="col-span-1">{process.priority}</div>
                  <div className="col-span-1">{process.cpuUsage.toFixed(1)}%</div>
                  <div className="col-span-1">{(process.memoryUsage / 1024).toFixed(1)} GB</div>
                  <div className="col-span-1">
                    {process.state === "running" ? `${process.quantumRemaining}/${process.quantum}` : "-"}
                  </div>
                  <div className="col-span-2 flex space-x-1">
                    {process.state !== "terminated" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        className="h-7 px-2 text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          terminateProcess(process.id)
                        }}
                      >
                        Terminate
                      </Button>
                    )}
                    {process.state === "ready" || process.state === "running" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          blockProcess(process.id, "User Blocked")
                        }}
                      >
                        Block
                      </Button>
                    ) : process.state === "blocked" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-xs"
                        onClick={(e) => {
                          e.stopPropagation()
                          unblockProcess(process.id)
                        }}
                      >
                        Unblock
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedProcess && (
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader>
                <CardTitle>Process Details: {selectedProcess.name}</CardTitle>
                <CardDescription>PID: {selectedProcess.id}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm text-gray-400 mb-1">State</div>
                    <div className={`font-medium ${getStateColor(selectedProcess.state)}`}>
                      {selectedProcess.state.charAt(0).toUpperCase() + selectedProcess.state.slice(1)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Priority</div>
                    <div className="font-medium">{selectedProcess.priority}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">CPU Usage</div>
                    <div className="font-medium">{selectedProcess.cpuUsage.toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Memory Usage</div>
                    <div className="font-medium">{(selectedProcess.memoryUsage / 1024).toFixed(2)} GB</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Start Time</div>
                    <div className="font-medium">{new Date(selectedProcess.startTime).toLocaleTimeString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Run Time</div>
                    <div className="font-medium">{selectedProcess.runTime} seconds</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-400 mb-1">Quantum</div>
                    <div className="font-medium">
                      {selectedProcess.state === "running"
                        ? `${selectedProcess.quantumRemaining}/${selectedProcess.quantum}`
                        : `${selectedProcess.quantum}`}
                    </div>
                  </div>
                  {selectedProcess.waitingFor && (
                    <div>
                      <div className="text-sm text-gray-400 mb-1">Waiting For</div>
                      <div className="font-medium">{selectedProcess.waitingFor}</div>
                    </div>
                  )}
                  {selectedProcess.blockedBy && (
                    <div>
                      <div className="text-sm text-gray-400 mb-1">Blocked By</div>
                      <div className="font-medium">Process {selectedProcess.blockedBy}</div>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="text-sm text-gray-400 mb-1">Set Priority</div>
                  <div className="flex items-center space-x-2">
                    <Slider
                      value={[selectedProcess.priority]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(value) => setProcessPriority(selectedProcess.id, value[0])}
                    />
                    <span className="w-8 text-center">{selectedProcess.priority}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="scheduling" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Scheduling Algorithm</CardTitle>
              <CardDescription>Configure how processes are scheduled for execution</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-400 mb-2">Current Algorithm</div>
                  <Select value={schedulingAlgorithm} onValueChange={(value) => setSchedulingAlgorithm(value as any)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select algorithm" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="round-robin">Round Robin</SelectItem>
                      <SelectItem value="priority">Priority Scheduling</SelectItem>
                      <SelectItem value="fcfs">First Come, First Served</SelectItem>
                      <SelectItem value="sjf">Shortest Job First</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {schedulingAlgorithm === "round-robin" && (
                  <div>
                    <div className="text-sm text-gray-400 mb-2">Quantum Size (time slices)</div>
                    <div className="flex items-center space-x-2">
                      <Slider
                        value={[quantumSize]}
                        min={1}
                        max={10}
                        step={1}
                        onValueChange={(value) => setQuantumSize(value[0])}
                      />
                      <span className="w-8 text-center">{quantumSize}</span>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                  <h3 className="font-medium mb-2">Algorithm Description</h3>
                  <p className="text-sm text-gray-300">
                    {schedulingAlgorithm === "round-robin"
                      ? "Round Robin: Each process is assigned a fixed time slice (quantum) in a cyclic way. Provides fair CPU time to all processes."
                      : schedulingAlgorithm === "priority"
                        ? "Priority Scheduling: Processes with higher priority are executed first. Can lead to starvation of lower priority processes."
                        : schedulingAlgorithm === "fcfs"
                          ? "First Come, First Served: Processes are executed in the order they arrive. Simple but can lead to convoy effect."
                          : "Shortest Job First: Process with the shortest execution time is selected first. Optimal for average waiting time."}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Scheduling Metrics</CardTitle>
              <CardDescription>Performance metrics for the current scheduling algorithm</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Average Waiting Time</div>
                  <div className="font-medium">
                    {(
                      processes.reduce((sum, p) => sum + (p.state === "ready" ? p.runTime : 0), 0) /
                      Math.max(1, processes.filter((p) => p.state === "ready").length)
                    ).toFixed(2)}{" "}
                    seconds
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400 mb-1">Average Turnaround Time</div>
                  <div className="font-medium">
                    {(processes.reduce((sum, p) => sum + p.runTime, 0) / Math.max(1, processes.length)).toFixed(2)}{" "}
                    seconds
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400 mb-1">CPU Utilization</div>
                  <div className="font-medium">
                    {(
                      (processes.filter((p) => p.state === "running").length / Math.max(1, processes.length)) *
                      100
                    ).toFixed(1)}
                    %
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400 mb-1">Context Switches</div>
                  <div className="font-medium">
                    {processes.reduce((sum, p) => sum + Math.floor(p.runTime / Math.max(1, p.quantum)), 0)}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="visualization" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Process State Visualization</CardTitle>
              <CardDescription>Visual representation of process states and transitions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] relative bg-gray-900 rounded-lg p-4">
                <ProcessStateVisualization processes={processes} activeProcessId={activeProcessId} />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Deadlock Simulation</CardTitle>
              <CardDescription>Simulate and visualize deadlock scenarios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <Button
                    onClick={() => {
                      // Create processes for deadlock simulation
                      const p1 = createProcess("Process A", 5, 256)
                      const p2 = createProcess("Process B", 5, 256)

                      // Simulate deadlock by having processes block each other
                      setTimeout(() => {
                        blockProcess(p1, "Waiting for Resource X")
                        blockProcess(p2, "Waiting for Resource Y")
                      }, 1000)
                    }}
                  >
                    Simulate Deadlock
                  </Button>
                  <Button
                    onClick={() => {
                      // Create processes for starvation simulation
                      const p1 = createProcess("High Priority", 10, 256)
                      const p2 = createProcess("Low Priority", 1, 256)

                      // Set priority scheduling to demonstrate starvation
                      setSchedulingAlgorithm("priority")
                    }}
                  >
                    Simulate Starvation
                  </Button>
                </div>

                <div className="p-4 bg-gray-700 rounded-lg">
                  <h3 className="font-medium mb-2">Resource Allocation Graph</h3>
                  <div className="h-[200px] relative bg-gray-900 rounded-lg p-4">
                    <ResourceAllocationGraph processes={processes} />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ProcessStateVisualization({
  processes,
  activeProcessId,
}: { processes: Process[]; activeProcessId: number | null }) {
  // Group processes by state
  const runningProcesses = processes.filter((p) => p.state === "running")
  const readyProcesses = processes.filter((p) => p.state === "ready")
  const waitingProcesses = processes.filter((p) => p.state === "waiting")
  const blockedProcesses = processes.filter((p) => p.state === "blocked")
  const terminatedProcesses = processes.filter((p) => p.state === "terminated")

  return (
    <div className="flex h-full">
      <div className="flex flex-col items-center justify-center space-y-4 w-full">
        {/* States */}
        <div className="grid grid-cols-5 gap-4 w-full">
          <div className="flex flex-col items-center">
            <div className="text-sm font-medium text-green-500 mb-2">Running</div>
            <div className="bg-gray-800 border border-green-500 rounded-lg p-2 w-full h-32 overflow-y-auto">
              {runningProcesses.map((p) => (
                <div
                  key={p.id}
                  className={`text-xs p-1 mb-1 rounded ${p.id === activeProcessId ? "bg-green-900" : "bg-gray-700"}`}
                >
                  {p.name} (PID: {p.id})
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-sm font-medium text-blue-500 mb-2">Ready</div>
            <div className="bg-gray-800 border border-blue-500 rounded-lg p-2 w-full h-32 overflow-y-auto">
              {readyProcesses.map((p) => (
                <div key={p.id} className="text-xs p-1 mb-1 rounded bg-gray-700">
                  {p.name} (PID: {p.id})
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-sm font-medium text-yellow-500 mb-2">Waiting</div>
            <div className="bg-gray-800 border border-yellow-500 rounded-lg p-2 w-full h-32 overflow-y-auto">
              {waitingProcesses.map((p) => (
                <div key={p.id} className="text-xs p-1 mb-1 rounded bg-gray-700">
                  {p.name} (PID: {p.id})
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-sm font-medium text-red-500 mb-2">Blocked</div>
            <div className="bg-gray-800 border border-red-500 rounded-lg p-2 w-full h-32 overflow-y-auto">
              {blockedProcesses.map((p) => (
                <div key={p.id} className="text-xs p-1 mb-1 rounded bg-gray-700">
                  {p.name} (PID: {p.id})
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="text-sm font-medium text-gray-500 mb-2">Terminated</div>
            <div className="bg-gray-800 border border-gray-500 rounded-lg p-2 w-full h-32 overflow-y-auto">
              {terminatedProcesses.map((p) => (
                <div key={p.id} className="text-xs p-1 mb-1 rounded bg-gray-700">
                  {p.name} (PID: {p.id})
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Arrows and transitions */}
        <div className="flex justify-between w-full px-10">
          <div className="text-xs text-gray-400">Dispatch</div>
          <div className="text-xs text-gray-400">I/O or Event Wait</div>
          <div className="text-xs text-gray-400">I/O or Event Complete</div>
          <div className="text-xs text-gray-400">Terminate</div>
        </div>
      </div>
    </div>
  )
}

function ResourceAllocationGraph({ processes }: { processes: Process[] }) {
  // This is a simplified visualization of resource allocation
  // In a real implementation, we would track actual resources and their allocation

  const blockedProcesses = processes.filter((p) => p.state === "blocked")

  return (
    <div className="flex items-center justify-center h-full">
      {blockedProcesses.length > 0 ? (
        <div className="flex flex-col items-center">
          <div className="text-sm mb-4">Resource Allocation Graph</div>
          <div className="flex space-x-8">
            {blockedProcesses.map((p) => (
              <div key={p.id} className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center border border-red-500">
                  P{p.id}
                </div>
                <div className="h-8 border-l border-yellow-500"></div>
                <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center border border-yellow-500">
                  R{p.id}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 text-xs text-gray-400">
            {blockedProcesses.length > 1 ? "Potential deadlock detected!" : "Process waiting for resource"}
          </div>
        </div>
      ) : (
        <div className="text-center text-gray-400">No blocked processes to visualize</div>
      )}
    </div>
  )
}
