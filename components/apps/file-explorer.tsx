"use client"

import { useState } from "react"
import { useFileSystemContext } from "@/components/filesystem-context"
import { useResourceContext } from "@/components/resource-context"
import { useAppContext } from "@/components/app-context"
import {
  Folder,
  FileText,
  Home,
  HardDrive,
  Download,
  ImageIcon,
  Music,
  Video,
  File,
  Trash2,
  RefreshCw,
  ChevronLeft,
  Grid,
  List,
  MoreVertical,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function FileExplorer() {
  const {
    files,
    currentDirectory,
    changeDirectory,
    getDirectoryContents,
    getFilePath,
    createFile,
    deleteFile,
    updateFileContent,
  } = useFileSystemContext()

  const { diskOperation } = useResourceContext()
  const { openWindow, windows } = useAppContext()

  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    documents: true,
    pictures: false,
    downloads: false,
  })

  const [selectedFile, setSelectedFile] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newItemType, setNewItemType] = useState<"file" | "directory">("file")
  const [newItemName, setNewItemName] = useState("")
  const [showFileContent, setShowFileContent] = useState(false)
  const [fileContent, setFileContent] = useState("")
  const [editingFile, setEditingFile] = useState<string | null>(null)

  const toggleFolder = (folderId: string) => {
    setExpandedFolders((prev) => ({
      ...prev,
      [folderId]: !prev[folderId],
    }))
  }

  const handleFileClick = (fileId: string) => {
    setSelectedFile(fileId)
    const file = files[fileId]

    if (file.type === "directory") {
      changeDirectory(fileId)
      // Simulate disk read operation
      diskOperation("read", 1024, getFilePath(fileId))
    }
  }

  const handleFileDoubleClick = (fileId: string) => {
    const file = files[fileId]

    if (file.type === "directory") {
      changeDirectory(fileId)
      // Simulate disk read operation
      diskOperation("read", 1024, getFilePath(fileId))
    } else if (file.name.endsWith(".txt") || file.name.endsWith(".md")) {
      // Buscar el editor de texto en las ventanas disponibles
      const textEditor = windows.find(w => w.id === "text-editor")
      if (textEditor) {
        // Guardar el ID del archivo actual y su contenido
        updateFileContent("text-editor-current", JSON.stringify({
          fileId: fileId,
          content: file.content || ""
        }))
        // Abrir el editor
        openWindow("text-editor")
      }
      // Simulate disk read operation
      diskOperation("read", file.size, getFilePath(fileId))
    }
  }

  const handleCreateItem = () => {
    if (newItemName.trim() === "") return

    const result = createFile(newItemName, newItemType)
    if (result) {
      // Simulate disk write operation
      diskOperation("write", newItemType === "file" ? 1024 : 0, `${getFilePath(currentDirectory)}/${newItemName}`)
      setShowCreateDialog(false)
      setNewItemName("")
    } else {
      alert(`Could not create ${newItemType}: ${newItemName}. It may already exist.`)
    }
  }

  const handleDeleteFile = (fileId: string) => {
    const file = files[fileId]
    if (confirm(`Are you sure you want to delete ${file.name}?`)) {
      deleteFile(fileId)
      // Simulate disk write operation
      diskOperation("write", 512, getFilePath(currentDirectory))
      if (selectedFile === fileId) {
        setSelectedFile(null)
      }
    }
  }

  const handleSaveFile = () => {
    if (editingFile) {
      updateFileContent(editingFile, fileContent)
      // Simulate disk write operation
      diskOperation("write", fileContent.length * 2, getFilePath(editingFile))
      setShowFileContent(false)
      setEditingFile(null)
    }
  }

  const currentDirectoryContents = getDirectoryContents()
  const currentPath = getFilePath(currentDirectory)

  return (
    <div className="h-full flex bg-gray-900 text-white">
      {/* Sidebar */}
      <div className="w-48 bg-gray-800 border-r border-gray-700">
        <div className="p-2">
          <div
            className="flex items-center px-2 py-1 hover:bg-gray-700 cursor-pointer rounded"
            onClick={() => changeDirectory("user")}
          >
            <Home className="h-5 w-5 mr-2 text-blue-500" />
            <span className="text-sm">Home</span>
          </div>
          <div
            className="flex items-center px-2 py-1 hover:bg-gray-700 cursor-pointer rounded"
            onClick={() => changeDirectory("root")}
          >
            <HardDrive className="h-5 w-5 mr-2 text-blue-500" />
            <span className="text-sm">This PC</span>
          </div>
          <div
            className="flex items-center px-2 py-1 hover:bg-gray-700 cursor-pointer rounded"
            onClick={() => changeDirectory("downloads")}
          >
            <Download className="h-5 w-5 mr-2 text-blue-500" />
            <span className="text-sm">Downloads</span>
          </div>
          <div
            className="flex items-center px-2 py-1 hover:bg-gray-700 cursor-pointer rounded"
            onClick={() => changeDirectory("pictures")}
          >
            <ImageIcon className="h-5 w-5 mr-2 text-blue-500" />
            <span className="text-sm">Pictures</span>
          </div>
          <div
            className="flex items-center px-2 py-1 hover:bg-gray-700 cursor-pointer rounded"
            onClick={() => changeDirectory("documents")}
          >
            <FileText className="h-5 w-5 mr-2 text-blue-500" />
            <span className="text-sm">Documents</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="bg-gray-800 p-2 flex items-center justify-between border-b border-gray-700">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => changeDirectory(files[currentDirectory]?.parent || "root")}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => window.location.reload()}>
              <RefreshCw className="h-5 w-5" />
            </Button>
            <div className="bg-gray-700 px-2 py-1 rounded text-sm">{currentPath}</div>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setNewItemType("file")
                setShowCreateDialog(true)
              }}
            >
              <File className="h-4 w-4 mr-1" />
              New File
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setNewItemType("directory")
                setShowCreateDialog(true)
              }}
            >
              <Folder className="h-4 w-4 mr-1" />
              New Folder
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setViewMode(viewMode === "list" ? "grid" : "list")}>
              {viewMode === "list" ? <Grid className="h-5 w-5" /> : <List className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* File list */}
        <div className="flex-1 overflow-auto p-2">
          {viewMode === "list" ? (
            <div className="space-y-1">
              {currentDirectoryContents.map((file) => (
                <div
                  key={file.id}
                  className={`flex items-center justify-between px-2 py-1 rounded cursor-pointer ${
                    selectedFile === file.id ? "bg-blue-600" : "hover:bg-gray-700"
                  }`}
                  onClick={() => handleFileClick(file.id)}
                  onDoubleClick={() => handleFileDoubleClick(file.id)}
                >
                  <div className="flex items-center">
                    {file.type === "directory" ? (
                      <Folder className="h-5 w-5 mr-2 text-yellow-500" />
                    ) : file.name.endsWith(".jpg") || file.name.endsWith(".png") ? (
                      <ImageIcon className="h-5 w-5 mr-2 text-purple-500" />
                    ) : file.name.endsWith(".mp3") || file.name.endsWith(".wav") ? (
                      <Music className="h-5 w-5 mr-2 text-green-500" />
                    ) : file.name.endsWith(".mp4") || file.name.endsWith(".mov") ? (
                      <Video className="h-5 w-5 mr-2 text-red-500" />
                    ) : (
                      <FileText className="h-5 w-5 mr-2 text-blue-500" />
                    )}
                    <span className="text-sm">{file.name}</span>
                  </div>

                  <div className="flex items-center text-xs text-gray-400">
                    <span className="mr-4">{new Date(file.modifiedAt).toLocaleDateString()}</span>
                    <span className="w-16 text-right">
                      {file.type === "directory"
                        ? "--"
                        : file.size < 1024
                          ? `${file.size} B`
                          : file.size < 1024 * 1024
                            ? `${(file.size / 1024).toFixed(1)} KB`
                            : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                    </span>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 ml-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteFile(file.id)
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4">
              {currentDirectoryContents.map((file) => (
                <div
                  key={file.id}
                  className={`flex flex-col items-center p-2 rounded cursor-pointer ${
                    selectedFile === file.id ? "bg-blue-600" : "hover:bg-gray-700"
                  }`}
                  onClick={() => handleFileClick(file.id)}
                  onDoubleClick={() => handleFileDoubleClick(file.id)}
                >
                  {file.type === "directory" ? (
                    <Folder className="h-16 w-16 text-yellow-500" />
                  ) : file.name.endsWith(".jpg") || file.name.endsWith(".png") ? (
                    <ImageIcon className="h-16 w-16 text-purple-500" />
                  ) : file.name.endsWith(".mp3") || file.name.endsWith(".wav") ? (
                    <Music className="h-16 w-16 text-green-500" />
                  ) : file.name.endsWith(".mp4") || file.name.endsWith(".mov") ? (
                    <Video className="h-16 w-16 text-red-500" />
                  ) : (
                    <FileText className="h-16 w-16 text-blue-500" />
                  )}
                  <span className="text-sm mt-2 text-center truncate w-full">{file.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create new item dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent className="bg-gray-800 text-white border-gray-700">
          <DialogHeader>
            <DialogTitle>Create New {newItemType === "file" ? "File" : "Folder"}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder={`Enter ${newItemType} name`}
              className="bg-gray-700 border-gray-600"
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateItem}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* File content dialog */}
      <Dialog
        open={showFileContent}
        onOpenChange={(open) => {
          if (!open) {
            setShowFileContent(false)
            setEditingFile(null)
          }
        }}
      >
        <DialogContent className="bg-gray-800 text-white border-gray-700 max-w-3xl h-[80vh]">
          <DialogHeader>
            <DialogTitle>{editingFile ? files[editingFile]?.name : "File Content"}</DialogTitle>
          </DialogHeader>
          <div className="py-4 flex-1 overflow-hidden">
            <textarea
              value={fileContent}
              onChange={(e) => setFileContent(e.target.value)}
              className="w-full h-[calc(80vh-10rem)] bg-gray-900 border border-gray-700 rounded p-2 font-mono text-sm resize-none"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowFileContent(false)
                setEditingFile(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveFile}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
