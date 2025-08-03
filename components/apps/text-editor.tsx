"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, Save, FileText, Folder } from "lucide-react"
import { useFileSystemContext } from "@/components/filesystem-context"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function TextEditor() {
  const { files, createFile, updateFileContent, getDirectoryContents } = useFileSystemContext()
  const [text, setText] = useState(
    "Welcome to the Text Editor!\n\nThis is a simple text editor application in our OS simulator. You can type here and use the formatting options above.\n\nTry it out!",
  )
  const [currentFile, setCurrentFile] = useState<string | null>(null)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showOpenDialog, setShowOpenDialog] = useState(false)
  const [fileName, setFileName] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Efecto para cargar el contenido del archivo actual
  useEffect(() => {
    const currentEditorFile = files["text-editor-current"]
    if (currentEditorFile && currentEditorFile.content) {
      try {
        const { fileId, content } = JSON.parse(currentEditorFile.content)
        setCurrentFile(fileId)
        setText(content)
      } catch (error) {
        console.error('Error parsing file content:', error)
      }
    }
  }, [files])

  const handleFormat = (command: string) => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    const selectedText = text.substring(start, end)
    let formattedText = ""

    switch (command) {
      case "bold":
        formattedText = `**${selectedText}**`
        break
      case "italic":
        formattedText = `*${selectedText}*`
        break
      case "underline":
        formattedText = `_${selectedText}_`
        break
    }

    const newText = text.substring(0, start) + formattedText + text.substring(end)
    setText(newText)
  }

  const handleAlign = (alignment: "left" | "center" | "right") => {
    const textarea = textareaRef.current
    if (!textarea) return

    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    
    // Encontrar el inicio y fin de la línea actual
    const lineStart = text.lastIndexOf("\n", start - 1) + 1
    const lineEnd = text.indexOf("\n", end)
    const currentLine = text.substring(lineStart, lineEnd === -1 ? text.length : lineEnd)
    
    let alignedText = ""
    switch (alignment) {
      case "left":
        alignedText = currentLine.trimStart()
        break
      case "center":
        alignedText = `${" ".repeat(Math.max(0, (80 - currentLine.trim().length) / 2))}${currentLine.trim()}`
        break
      case "right":
        alignedText = `${" ".repeat(Math.max(0, 80 - currentLine.trim().length))}${currentLine.trim()}`
        break
    }

    const newText = text.substring(0, lineStart) + alignedText + text.substring(lineEnd === -1 ? text.length : lineEnd)
    setText(newText)
  }

  const handleSave = () => {
    if (currentFile) {
      // Si tenemos un archivo actual, actualizamos su contenido
      updateFileContent(currentFile, text)
      // También actualizamos el archivo temporal con el nuevo contenido
      updateFileContent("text-editor-current", JSON.stringify({
        fileId: currentFile,
        content: text
      }))
    } else {
      setShowSaveDialog(true)
    }
  }

  const handleSaveAs = () => {
    if (!fileName.trim()) return

    const fileId = createFile(fileName, "file", text)
    if (fileId) {
      setCurrentFile(fileId)
      // Actualizar el archivo temporal con el nuevo archivo
      updateFileContent("text-editor-current", JSON.stringify({
        fileId: fileId,
        content: text
      }))
      setShowSaveDialog(false)
      setFileName("")
    }
  }

  const handleOpen = () => {
    setShowOpenDialog(true)
  }

  const handleFileSelect = (fileId: string) => {
    const file = files[fileId]
    if (file && file.type === "file") {
      setText(file.content || "")
      setCurrentFile(fileId)
      // Actualizar el archivo temporal con el archivo seleccionado
      updateFileContent("text-editor-current", JSON.stringify({
        fileId: fileId,
        content: file.content || ""
      }))
      setShowOpenDialog(false)
    }
  }

  return (
    <div className="h-full flex flex-col bg-gray-800">
      {/* Toolbar */}
      <div className="bg-gray-700 border-b border-gray-600 p-2 flex items-center justify-between">
        <div className="flex items-center gap-1 mr-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={handleSave}
          >
            <Save className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={handleOpen}
          >
            <FileText className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 text-sm text-gray-300 px-2">
          {currentFile ? files[currentFile]?.name || "Untitled" : "Untitled"}
        </div>

        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleFormat("bold")}
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleFormat("italic")}
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleFormat("underline")}
          >
            <Underline className="h-4 w-4" />
          </Button>
        </div>

        <div className="h-5 w-px bg-gray-500 mx-2" />

        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleAlign("left")}
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleAlign("center")}
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 text-gray-200 hover:text-white hover:bg-gray-600"
            onClick={() => handleAlign("right")}
          >
            <AlignRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor */}
      <textarea
        ref={textareaRef}
        className="flex-1 p-4 resize-none outline-none font-mono text-sm bg-gray-800 text-gray-100"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck="false"
      />

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white border border-gray-600 rounded-lg shadow-lg z-[9999]">
          <DialogHeader>
            <DialogTitle className="text-white">Save File</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Input
              placeholder="Enter file name..."
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="bg-gray-700 text-white border-gray-600 focus:border-blue-500"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)} className="text-white hover:bg-gray-700">
              Cancel
            </Button>
            <Button onClick={handleSaveAs} className="bg-blue-600 text-white hover:bg-blue-700">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Open Dialog */}
      <Dialog open={showOpenDialog} onOpenChange={setShowOpenDialog}>
        <DialogContent className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gray-800 text-white border border-gray-600 rounded-lg shadow-lg z-[9999]">
          <DialogHeader>
            <DialogTitle className="text-white">Open File</DialogTitle>
          </DialogHeader>
          <div className="py-4 max-h-[300px] overflow-y-auto">
            {getDirectoryContents()
              .filter((file) => file.type === "file" && (file.name.endsWith(".txt") || file.name.endsWith(".md")))
              .map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-2 p-2 hover:bg-gray-700 cursor-pointer rounded text-white"
                  onClick={() => handleFileSelect(file.id)}
                >
                  <FileText className="h-4 w-4" />
                  <span>{file.name}</span>
                </div>
              ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOpenDialog(false)} className="text-white hover:bg-gray-700">
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
