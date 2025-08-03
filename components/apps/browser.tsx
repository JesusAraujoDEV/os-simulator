"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ArrowLeft, ArrowRight, RotateCcw, Home, Star, Menu, Search } from "lucide-react"

export default function Browser() {
  const [url, setUrl] = useState("https://example.com")
  const [isLoading, setIsLoading] = useState(false)

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate loading
    setTimeout(() => {
      setIsLoading(false)
    }, 1000)
  }

  return (
    <div className="h-full flex flex-col">
      {/* Browser toolbar */}
      <div className="bg-gray-800 border-b border-gray-700 p-2 flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <ArrowRight className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <RotateCcw className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <Home className="h-4 w-4" />
        </Button>

        <form onSubmit={handleNavigate} className="flex-1 flex items-center">
          <div className="relative flex-1">
            <Input 
              type="text" 
              value={url} 
              onChange={(e) => setUrl(e.target.value)} 
              className="h-8 pl-8 pr-4 bg-gray-700 border-gray-600 text-gray-100" 
            />
            <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </form>

        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <Star className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-300 hover:text-white hover:bg-gray-700">
          <Menu className="h-4 w-4" />
        </Button>
      </div>

      {/* Browser content */}
      <div className="flex-1 bg-gray-100 overflow-auto">
        {isLoading ? (
          <div className="h-full flex items-center justify-center">
            <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        ) : (
          <div className="p-8">
            <h1 className="text-3xl font-bold mb-4 text-gray-900">Example Domain</h1>
            <p className="mb-4 text-gray-700">
              This domain is for use in illustrative examples in documents. You may use this domain in literature
              without prior coordination or asking for permission.
            </p>
            <p className="mb-4">
              <a href="#" className="text-blue-600 hover:text-blue-800 hover:underline">
                More information...
              </a>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
