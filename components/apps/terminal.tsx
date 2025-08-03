"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useFileSystemContext } from "@/components/filesystem-context"
import { useProcessContext } from "@/components/process-context"
import { useResourceContext } from "@/components/resource-context"

export default function Terminal() {
  const [history, setHistory] = useState<string[]>([
    "Welcome to Terminal v2.0.0",
    "Type 'help' to see available commands",
    "",
  ])
  const [input, setInput] = useState("")
  const [currentPath, setCurrentPath] = useState("/home/user")
  const terminalRef = useRef<HTMLDivElement>(null)

  const {
    files,
    currentDirectory,
    createFile,
    deleteFile,
    changeDirectory,
    getDirectoryContents,
    getFilePath,
    getFileById,
    updateFileContent,
  } = useFileSystemContext()

  const { createProcess, terminateProcess, processes } = useProcessContext()
  const { diskOperation, resources } = useResourceContext()

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [history])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      processCommand(input)
      setInput("")
    }
  }

  const processCommand = (cmd: string) => {
    const newHistory = [...history, `${currentPath}> ${cmd}`]

    const args = cmd.trim().split(/\s+/)
    const command = args[0].toLowerCase()

    if (command === "") {
      setHistory([...newHistory, ""])
      return
    }

    switch (command) {
      case "help":
        setHistory([
          ...newHistory,
          "Available commands:",
          "  help - Show this help message",
          "  clear - Clear the terminal",
          "  echo [text] - Display text",
          "  date - Show current date and time",
          "  ls - List directory contents",
          "  cd [directory] - Change directory",
          "  pwd - Print working directory",
          "  mkdir [name] - Create a directory",
          "  touch [name] - Create a file",
          "  rm [name] - Remove a file or directory",
          "  cat [file] - Display file contents",
          "  nano [file] - Edit file contents",
          "  ps - List running processes",
          "  kill [pid] - Terminate a process",
          "  top - Display system resource usage",
          "  whoami - Display current user",
          "  exit - Close the terminal",
          "",
        ])
        break

      case "clear":
        setHistory([""])
        break

      case "echo":
        setHistory([...newHistory, args.slice(1).join(" "), ""])
        break

      case "date":
        setHistory([...newHistory, new Date().toString(), ""])
        break

      case "ls":
        const contents = getDirectoryContents()
        const fileList = contents.map((file) => {
          const isDir = file.type === "directory"
          return `${isDir ? "d" : "-"}rwxr-xr-x  ${file.size.toString().padStart(8)} ${new Date(file.modifiedAt).toLocaleString()} ${isDir ? file.name + "/" : file.name}`
        })

        if (fileList.length === 0) {
          setHistory([...newHistory, "Directory is empty", ""])
        } else {
          setHistory([...newHistory, ...fileList, ""])
        }

        // Simulate disk read operation
        diskOperation("read", 1024, currentPath)
        break

      case "cd":
        if (args.length < 2) {
          // Default to home directory
          changeDirectory("user")
          setCurrentPath("/home/user")
        } else {
          const targetDir = args[1]

          if (targetDir === "..") {
            // Go up one directory
            const currentDir = getFileById(currentDirectory)
            if (currentDir && currentDir.parent) {
              const parentDir = getFileById(currentDir.parent)
              if (parentDir) {
                changeDirectory(currentDir.parent)
                const pathParts = currentPath.split("/")
                setCurrentPath(pathParts.slice(0, -1).join("/") || "/")
              }
            }
          } else if (targetDir === "/") {
            // Go to root
            changeDirectory("root")
            setCurrentPath("/")
          } else if (targetDir.startsWith("/")) {
            // Absolute path
            setHistory([...newHistory, "Absolute paths not fully implemented", ""])
          } else {
            // Relative path
            const contents = getDirectoryContents()
            const targetFile = contents.find((f) => f.name === targetDir && f.type === "directory")

            if (targetFile) {
              changeDirectory(targetFile.id)
              setCurrentPath(`${currentPath === "/" ? "" : currentPath}/${targetFile.name}`)
            } else {
              setHistory([...newHistory, `cd: ${targetDir}: No such directory`, ""])
            }
          }
        }
        break

      case "pwd":
        setHistory([...newHistory, currentPath, ""])
        break

      case "mkdir":
        if (args.length < 2) {
          setHistory([...newHistory, "mkdir: missing operand", ""])
        } else {
          const dirName = args[1]
          const result = createFile(dirName, "directory")

          if (result) {
            setHistory([...newHistory, ""])
            // Simulate disk write operation
            diskOperation("write", 1024, `${currentPath}/${dirName}`)
          } else {
            setHistory([...newHistory, `mkdir: cannot create directory '${dirName}': File exists or invalid name`, ""])
          }
        }
        break

      case "touch":
        if (args.length < 2) {
          setHistory([...newHistory, "touch: missing operand", ""])
        } else {
          const fileName = args[1]
          const result = createFile(fileName, "file", "")

          if (result) {
            setHistory([...newHistory, ""])
            // Simulate disk write operation
            diskOperation("write", 1024, `${currentPath}/${fileName}`)
          } else {
            setHistory([...newHistory, `touch: cannot create file '${fileName}': File exists or invalid name`, ""])
          }
        }
        break

      case "rm":
        if (args.length < 2) {
          setHistory([...newHistory, "rm: missing operand", ""])
        } else {
          const fileName = args[1]
          const contents = getDirectoryContents()
          const fileToDelete = contents.find((f) => f.name === fileName)

          if (fileToDelete) {
            const result = deleteFile(fileToDelete.id)
            if (result) {
              setHistory([...newHistory, ""])
              // Simulate disk write operation
              diskOperation("write", 512, currentPath)
            } else {
              setHistory([...newHistory, `rm: cannot remove '${fileName}': Permission denied`, ""])
            }
          } else {
            setHistory([...newHistory, `rm: cannot remove '${fileName}': No such file or directory`, ""])
          }
        }
        break

      case "cat":
        if (args.length < 2) {
          setHistory([...newHistory, "cat: missing operand", ""])
        } else {
          const fileName = args[1]
          const contents = getDirectoryContents()
          const fileToRead = contents.find((f) => f.name === fileName && f.type === "file")

          if (fileToRead) {
            const fileContent = fileToRead.content || ""
            setHistory([...newHistory, fileContent, ""])
            // Simulate disk read operation
            diskOperation("read", fileToRead.size, `${currentPath}/${fileName}`)
          } else {
            setHistory([...newHistory, `cat: ${fileName}: No such file`, ""])
          }
        }
        break

      case "nano":
        if (args.length < 2) {
          setHistory([...newHistory, "nano: missing operand", ""])
        } else {
          const fileName = args[1]
          const contents = getDirectoryContents()
          let fileToEdit = contents.find((f) => f.name === fileName && f.type === "file")

          if (!fileToEdit) {
            // Create the file if it doesn't exist
            const newFileId = createFile(fileName, "file", "")
            if (newFileId) {
              fileToEdit = getFileById(newFileId)
              // Simulate disk write operation
              diskOperation("write", 1024, `${currentPath}/${fileName}`)
            }
          }

          if (fileToEdit) {
            const currentContent = fileToEdit.content || ""
            const newContent = prompt(`Editing ${fileName}. Enter new content:`, currentContent)

            if (newContent !== null) {
              updateFileContent(fileToEdit.id, newContent)
              setHistory([...newHistory, `File ${fileName} saved`, ""])
              // Simulate disk write operation
              diskOperation("write", newContent.length * 2, `${currentPath}/${fileName}`)
            } else {
              setHistory([...newHistory, `File ${fileName} not modified`, ""])
            }
          } else {
            setHistory([...newHistory, `nano: Error creating file ${fileName}`, ""])
          }
        }
        break

      case "ps":
        const processList = [
          "  PID  STATE     CPU   MEM   NAME",
          ...processes.map(
            (p) =>
              `  ${p.id.toString().padStart(3)}  ${p.state.padEnd(8)} ${p.cpuUsage.toFixed(1).padStart(5)}% ${(p.memoryUsage / 1024).toFixed(1).padStart(5)}G  ${p.name}`,
          ),
        ]
        setHistory([...newHistory, ...processList, ""])
        break

      case "kill":
        if (args.length < 2) {
          setHistory([...newHistory, "kill: missing operand", ""])
        } else {
          const pid = Number.parseInt(args[1])
          if (isNaN(pid)) {
            setHistory([...newHistory, `kill: invalid process id: ${args[1]}`, ""])
          } else {
            terminateProcess(pid)
            setHistory([...newHistory, `Process ${pid} terminated`, ""])
          }
        }
        break

      case "top":
        const resourceInfo = [
          `CPU Usage: ${resources.cpu.usage.toFixed(1)}%`,
          `Memory: ${(resources.memory.used / 1024).toFixed(1)}GB / ${(resources.memory.total / 1024).toFixed(1)}GB`,
          `Disk: ${(resources.disk.used / 1024).toFixed(1)}GB / ${(resources.disk.total / 1024).toFixed(1)}GB`,
          `Network: ↑${resources.network.upload.toFixed(1)}MB/s ↓${resources.network.download.toFixed(1)}MB/s`,
          "",
          "  PID  CPU   MEM   NAME",
          ...resources.memory.processes
            .sort((a, b) => b.usage - a.usage)
            .map(
              (p) =>
                `  ${p.id.toString().padStart(3)}  ${(p.usage / 100).toFixed(1).padStart(4)}% ${(p.usage / 1024).toFixed(1).padStart(5)}G  ${p.name}`,
            ),
        ]
        setHistory([...newHistory, ...resourceInfo, ""])
        break

      case "whoami":
        setHistory([...newHistory, "user", ""])
        break

      case "exit":
        setHistory([...newHistory, "Closing terminal...", ""])
        // In a real app, we would close the window here
        break

      default:
        setHistory([
          ...newHistory,
          `'${args[0]}' is not recognized as an internal or external command, operable program or batch file.`,
          "",
        ])
    }
  }

  return (
    <div ref={terminalRef} className="h-full bg-gray-900 text-green-500 p-2 font-mono text-sm overflow-auto">
      {history.map((line, i) => (
        <div key={i}>{line}</div>
      ))}
      <div className="flex">
        <span>{currentPath}&gt; </span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent outline-none border-none"
          autoFocus
        />
      </div>
    </div>
  )
}
