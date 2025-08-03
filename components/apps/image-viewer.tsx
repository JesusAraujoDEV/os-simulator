"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { ZoomIn, ZoomOut, RotateCw, RotateCcw, ImageIcon } from "lucide-react"
import { useFileSystemContext } from "@/components/filesystem-context"

export default function ImageViewer() {
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const { files } = useFileSystemContext()

  // Find all image files in the file system
  const imageFiles = Object.values(files).filter(
    (file) =>
      file.type === "file" && (file.name.endsWith(".jpg") || file.name.endsWith(".png") || file.name.endsWith(".jpeg")),
  )

  const currentImage = imageFiles[currentImageIndex]

  const handleZoomIn = () => {
    setZoom(Math.min(zoom + 10, 200))
  }

  const handleZoomOut = () => {
    setZoom(Math.max(zoom - 10, 50))
  }

  const handleRotateClockwise = () => {
    setRotation((rotation + 90) % 360)
  }

  const handleRotateCounterClockwise = () => {
    setRotation((rotation - 90 + 360) % 360)
  }

  const handlePrevImage = () => {
    setCurrentImageIndex((currentImageIndex - 1 + imageFiles.length) % imageFiles.length)
    resetView()
  }

  const handleNextImage = () => {
    setCurrentImageIndex((currentImageIndex + 1) % imageFiles.length)
    resetView()
  }

  const resetView = () => {
    setZoom(100)
    setRotation(0)
  }

  return (
    <div className="h-full flex flex-col bg-gray-900 text-white">
      {/* Toolbar */}
      <div className="bg-gray-800 p-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" onClick={handleZoomOut}>
            <ZoomOut className="h-5 w-5" />
          </Button>
          <Slider
            value={[zoom]}
            min={50}
            max={200}
            step={10}
            className="w-32"
            onValueChange={(value) => setZoom(value[0])}
          />
          <Button variant="ghost" size="icon" onClick={handleZoomIn}>
            <ZoomIn className="h-5 w-5" />
          </Button>
          <div className="text-sm ml-2">{zoom}%</div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="icon" onClick={handleRotateCounterClockwise}>
            <RotateCcw className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={handleRotateClockwise}>
            <RotateCw className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Image display */}
      <div className="flex-1 flex items-center justify-center bg-gray-950 overflow-hidden">
        {imageFiles.length > 0 ? (
          <div
            style={{
              transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
              transition: "transform 0.3s ease",
            }}
            className="flex items-center justify-center"
          >
            <img
              src={`/placeholder.svg?height=400&width=600`}
              alt={currentImage.name}
              className="max-w-full max-h-full object-contain"
            />
          </div>
        ) : (
          <div className="text-center text-gray-500">
            <ImageIcon className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p>No images found in the file system</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      {imageFiles.length > 1 && (
        <div className="bg-gray-800 p-2 flex items-center justify-between">
          <Button variant="ghost" onClick={handlePrevImage}>
            Previous
          </Button>
          <div className="text-sm">
            {currentImageIndex + 1} / {imageFiles.length}
          </div>
          <Button variant="ghost" onClick={handleNextImage}>
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
