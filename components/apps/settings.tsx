"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Monitor, Volume2, Wifi, Bluetooth, BatteryMedium, User, Lock, Bell, Globe, Clock } from "lucide-react"

export default function Settings() {
  const [theme, setTheme] = useState("dark")
  const [notifications, setNotifications] = useState(true)
  const [language, setLanguage] = useState("en")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [darkMode, setDarkMode] = useState(false)
  const [wifi, setWifi] = useState(true)
  const [bluetooth, setBluetooth] = useState(false)
  const [volume, setVolume] = useState(75)
  const [brightness, setBrightness] = useState(80)

  return (
    <div className="h-full flex flex-col">
      {/* Settings header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <h1 className="text-xl font-bold text-gray-100">Settings</h1>
      </div>

      {/* Settings content */}
      <div className="flex-1 bg-gray-100 overflow-auto p-6">
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="general" className="text-gray-700">General</TabsTrigger>
            <TabsTrigger value="account" className="text-gray-700">Account</TabsTrigger>
            <TabsTrigger value="privacy" className="text-gray-700">Privacy</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="theme" className="text-gray-900">Theme</Label>
                <Select value={theme} onValueChange={setTheme}>
                  <SelectTrigger className="w-[180px] bg-white">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="notifications" className="text-gray-900">Notifications</Label>
                <Switch
                  id="notifications"
                  checked={notifications}
                  onCheckedChange={setNotifications}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="language" className="text-gray-900">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-[180px] bg-white">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-900">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-900">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white"
                />
              </div>

              <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Save Changes
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="data-collection" className="text-gray-900">Data Collection</Label>
                <Switch id="data-collection" />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="location" className="text-gray-900">Location Services</Label>
                <Switch id="location" />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="cookies" className="text-gray-900">Cookies</Label>
                <Switch id="cookies" />
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <h1 className="text-2xl font-bold mb-6 mt-6 text-gray-900">Display</h1>

        <div className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Appearance</h2>
            <div className="flex items-center justify-between">
              <Label htmlFor="dark-mode" className="text-gray-900">Dark Mode</Label>
              <Switch id="dark-mode" checked={darkMode} onCheckedChange={setDarkMode} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="brightness" className="text-gray-900">Brightness</Label>
              <div className="flex items-center gap-2">
                <input
                  id="brightness"
                  type="range"
                  min="0"
                  max="100"
                  value={brightness}
                  onChange={(e) => setBrightness(Number.parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm w-8 text-right text-gray-900">{brightness}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Sound</h2>
            <div className="space-y-2">
              <Label htmlFor="volume" className="text-gray-900">Volume</Label>
              <div className="flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-gray-700" />
                <input
                  id="volume"
                  type="range"
                  min="0"
                  max="100"
                  value={volume}
                  onChange={(e) => setVolume(Number.parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm w-8 text-right text-gray-900">{volume}%</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Network</h2>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wifi className="h-5 w-5 text-gray-700" />
                <Label htmlFor="wifi" className="text-gray-900">Wi-Fi</Label>
              </div>
              <Switch id="wifi" checked={wifi} onCheckedChange={setWifi} />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bluetooth className="h-5 w-5 text-gray-700" />
                <Label htmlFor="bluetooth" className="text-gray-900">Bluetooth</Label>
              </div>
              <Switch id="bluetooth" checked={bluetooth} onCheckedChange={setBluetooth} />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Notifications</h2>
            <div className="flex items-center justify-between">
              <Label htmlFor="notifications" className="text-gray-900">Allow Notifications</Label>
              <Switch id="notifications" checked={notifications} onCheckedChange={setNotifications} />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-lg font-medium text-gray-900">Power</h2>
            <div className="flex items-center gap-2">
              <BatteryMedium className="h-5 w-5 text-gray-700" />
              <span className="text-gray-900">Battery: 85% - 4:32 remaining</span>
            </div>
            <div className="space-y-2">
              <Label className="text-gray-900">Power Mode</Label>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="justify-center text-gray-900 bg-white hover:bg-gray-100">
                  Balanced
                </Button>
                <Button variant="outline" className="justify-center text-gray-900 bg-white hover:bg-gray-100">
                  Performance
                </Button>
                <Button variant="outline" className="justify-center text-gray-900 bg-white hover:bg-gray-100">
                  Battery Saver
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
