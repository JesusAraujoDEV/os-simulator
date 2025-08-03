"use client"

import { useResourceContext } from "@/components/resource-context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Activity, Cpu, HardDrive, MemoryStickIcon as Memory, Network } from "lucide-react"
import { useEffect, useRef, useState } from "react"

export default function ResourceMonitor() {
  const { resources } = useResourceContext()
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="h-full flex flex-col bg-gray-900 text-white p-4 overflow-auto">
      <h1 className="text-xl font-bold mb-4 flex items-center">
        <Activity className="mr-2 h-5 w-5" /> Resource Monitor
      </h1>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="grid grid-cols-4 mb-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="cpu">CPU</TabsTrigger>
          <TabsTrigger value="memory">Memory</TabsTrigger>
          <TabsTrigger value="disk">Disk</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResourceCard
              title="CPU Usage"
              value={`${resources.cpu.usage.toFixed(1)}%`}
              icon={<Cpu className="h-5 w-5" />}
              progress={resources.cpu.usage}
              description="Current processor utilization"
            />
            <ResourceCard
              title="Memory Usage"
              value={`${(resources.memory.used / 1024).toFixed(1)} GB / ${(resources.memory.total / 1024).toFixed(1)} GB`}
              icon={<Memory className="h-5 w-5" />}
              progress={(resources.memory.used / resources.memory.total) * 100}
              description="Physical memory utilization"
            />
            <ResourceCard
              title="Disk Usage"
              value={`${(resources.disk.used / 1024).toFixed(1)} GB / ${(resources.disk.total / 1024).toFixed(1)} GB`}
              icon={<HardDrive className="h-5 w-5" />}
              progress={(resources.disk.used / resources.disk.total) * 100}
              description="Storage utilization"
            />
            <ResourceCard
              title="Network"
              value={`↑ ${resources.network.upload.toFixed(1)} MB/s | ↓ ${resources.network.download.toFixed(1)} MB/s`}
              icon={<Network className="h-5 w-5" />}
              description={`${resources.network.connections} active connections`}
            />
          </div>

          <Card className="mt-4 bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Resource History</CardTitle>
              <CardDescription>System resource utilization over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResourceHistoryChart resources={resources} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cpu" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>CPU Utilization</CardTitle>
              <CardDescription>Current processor activity</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div className="text-2xl font-bold">{resources.cpu.usage.toFixed(1)}%</div>
                <Progress value={resources.cpu.usage} className="w-2/3" />
              </div>

              <div className="grid grid-cols-4 gap-4 mt-6">
                {resources.cpu.cores.map((usage, index) => (
                  <div key={index} className="text-center">
                    <div className="text-sm text-gray-400">Core {index + 1}</div>
                    <div className="text-lg font-medium">{usage.toFixed(1)}%</div>
                    <Progress value={usage} className="mt-1" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Process CPU Usage</CardTitle>
              <CardDescription>Top processes by CPU utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resources.memory.processes
                  .slice()
                  .sort((a, b) => b.usage - a.usage)
                  .slice(0, 5)
                  .map((process) => (
                    <div key={process.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{process.name}</div>
                        <div className="text-sm text-gray-400">PID: {process.id}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{(process.usage / 100).toFixed(1)}%</div>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="memory" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Memory Usage</CardTitle>
              <CardDescription>Physical memory utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-2xl font-bold">
                    {(resources.memory.used / 1024).toFixed(1)} GB / {(resources.memory.total / 1024).toFixed(1)} GB
                  </div>
                  <div className="text-sm text-gray-400">{(resources.memory.free / 1024).toFixed(1)} GB Available</div>
                </div>
                <Progress value={(resources.memory.used / resources.memory.total) * 100} className="w-2/3" />
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Memory Allocation</h3>
                <div className="space-y-4">
                  {resources.memory.processes.map((process) => (
                    <div key={process.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">{process.name}</div>
                        <div className="text-sm text-gray-400">PID: {process.id}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{(process.usage / 1024).toFixed(2)} GB</div>
                        <div className="text-sm text-gray-400">
                          {((process.usage / resources.memory.total) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="disk" className="space-y-4">
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle>Disk Usage</CardTitle>
              <CardDescription>Storage utilization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-2xl font-bold">
                    {(resources.disk.used / 1024).toFixed(1)} GB / {(resources.disk.total / 1024).toFixed(1)} GB
                  </div>
                  <div className="text-sm text-gray-400">{(resources.disk.free / 1024).toFixed(1)} GB Available</div>
                </div>
                <Progress value={(resources.disk.used / resources.disk.total) * 100} className="w-2/3" />
              </div>

              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="text-center">
                  <div className="text-sm text-gray-400">Read Speed</div>
                  <div className="text-lg font-medium">{resources.disk.readSpeed} MB/s</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-400">Write Speed</div>
                  <div className="text-lg font-medium">{resources.disk.writeSpeed} MB/s</div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Recent Disk Operations</h3>
                <div className="space-y-2">
                  {resources.disk.operations.map((op, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        <span
                          className={`inline-block w-2 h-2 rounded-full mr-2 ${
                            op.type === "read" ? "bg-blue-500" : "bg-green-500"
                          }`}
                        ></span>
                        <span>{op.type === "read" ? "Read" : "Write"}</span>
                      </div>
                      <div>{(op.size / 1024).toFixed(2)} MB</div>
                      <div className="text-gray-400 truncate max-w-[150px]">{op.path}</div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function ResourceCard({ title, value, icon, progress, description }: any) {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{title}</CardTitle>
          {icon}
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-2">{value}</div>
        {progress !== undefined && <Progress value={progress} />}
      </CardContent>
    </Card>
  )
}

function ResourceHistoryChart({ resources }: { resources: any }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 })

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current
      const ctx = canvas.getContext("2d")
      if (!ctx) return

      // Set canvas dimensions
      const rect = canvas.parentElement?.getBoundingClientRect()
      if (rect) {
        canvas.width = rect.width
        canvas.height = 200
        setDimensions({ width: rect.width, height: 200 })
      }

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw background grid
      ctx.strokeStyle = "#2d3748"
      ctx.lineWidth = 1
      ctx.beginPath()
      for (let i = 0; i < canvas.height; i += 40) {
        ctx.moveTo(0, i)
        ctx.lineTo(canvas.width, i)
      }
      ctx.stroke()

      // Draw CPU usage line
      const drawLine = (data: number[], color: string, max: number) => {
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.beginPath()
        data.forEach((value, index) => {
          const x = (index / (data.length - 1)) * canvas.width
          const y = canvas.height - (value / max) * canvas.height
          if (index === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        })
        ctx.stroke()
      }

      // Draw CPU usage
      drawLine(
        resources.history.map((h: any) => h.cpu),
        "#3b82f6",
        100,
      )

      // Draw memory usage
      drawLine(
        resources.history.map((h: any) => h.memory),
        "#10b981",
        resources.memory.total,
      )

      // Draw network usage
      drawLine(
        resources.history.map((h: any) => h.network.download * 5),
        "#f59e0b",
        100,
      )
    }
  }, [resources, dimensions])

  return (
    <div className="w-full h-[200px] relative">
      <canvas ref={canvasRef} className="w-full h-full" />
      <div className="absolute bottom-0 left-0 flex gap-4 text-xs">
        <div className="flex items-center">
          <span className="inline-block w-3 h-1 bg-blue-500 mr-1"></span>
          <span>CPU</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-3 h-1 bg-green-500 mr-1"></span>
          <span>Memory</span>
        </div>
        <div className="flex items-center">
          <span className="inline-block w-3 h-1 bg-yellow-500 mr-1"></span>
          <span>Network</span>
        </div>
      </div>
    </div>
  )
}
