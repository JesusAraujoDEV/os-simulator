"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type FileType = "file" | "directory"

export type FileSystemNode = {
  id: string
  name: string
  type: FileType
  content?: string
  size: number
  createdAt: number
  modifiedAt: number
  parent: string | null
  children?: string[]
}

type FileSystemContextType = {
  files: Record<string, FileSystemNode>
  currentDirectory: string
  createFile: (name: string, type: FileType, content?: string) => string | null
  deleteFile: (id: string) => boolean
  renameFile: (id: string, newName: string) => boolean
  updateFileContent: (id: string, content: string) => boolean
  moveFile: (id: string, newParentId: string) => boolean
  changeDirectory: (id: string) => boolean
  getDirectoryContents: (id?: string) => FileSystemNode[]
  getFilePath: (id: string) => string
  getFileById: (id: string) => FileSystemNode | null
}

const FileSystemContext = createContext<FileSystemContextType | undefined>(undefined)

// Initial file system structure
const initialFileSystem: Record<string, FileSystemNode> = {
  root: {
    id: "root",
    name: "/",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30, // 30 days ago
    modifiedAt: Date.now() - 86400000 * 5, // 5 days ago
    parent: null,
    children: ["home", "bin", "etc", "var", "usr"],
  },
  home: {
    id: "home",
    name: "home",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 5,
    parent: "root",
    children: ["user"],
  },
  user: {
    id: "user",
    name: "user",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 5,
    parent: "home",
    children: ["documents", "downloads", "pictures", "desktop"],
  },
  documents: {
    id: "documents",
    name: "Documents",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 2,
    parent: "user",
    children: ["resume", "notes", "project"],
  },
  resume: {
    id: "resume",
    name: "Resume.docx",
    type: "file",
    content:
      "# Professional Resume\n\nJohn Doe\nSoftware Engineer\n\n## Experience\n- Company A (2018-2020)\n- Company B (2020-Present)",
    size: 1024 * 25, // 25 KB
    createdAt: Date.now() - 86400000 * 20,
    modifiedAt: Date.now() - 86400000 * 2,
    parent: "documents",
  },
  notes: {
    id: "notes",
    name: "Notes.txt",
    type: "file",
    content: "Meeting notes:\n- Discuss project timeline\n- Review budget\n- Assign tasks",
    size: 1024 * 5, // 5 KB
    createdAt: Date.now() - 86400000 * 15,
    modifiedAt: Date.now() - 86400000 * 5,
    parent: "documents",
  },
  project: {
    id: "project",
    name: "Project",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 10,
    modifiedAt: Date.now() - 86400000 * 1,
    parent: "documents",
    children: ["readme", "code"],
  },
  readme: {
    id: "readme",
    name: "README.md",
    type: "file",
    content: "# Project Documentation\n\nThis is a sample project.\n\n## Installation\n\n```\nnpm install\n```",
    size: 1024 * 10, // 10 KB
    createdAt: Date.now() - 86400000 * 10,
    modifiedAt: Date.now() - 86400000 * 1,
    parent: "project",
  },
  code: {
    id: "code",
    name: "main.js",
    type: "file",
    content: "function main() {\n  console.log('Hello, world!');\n}\n\nmain();",
    size: 1024 * 2, // 2 KB
    createdAt: Date.now() - 86400000 * 8,
    modifiedAt: Date.now() - 86400000 * 1,
    parent: "project",
  },
  downloads: {
    id: "downloads",
    name: "Downloads",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 3,
    parent: "user",
    children: ["installer"],
  },
  installer: {
    id: "installer",
    name: "setup.exe",
    type: "file",
    size: 1024 * 1024 * 50, // 50 MB
    createdAt: Date.now() - 86400000 * 3,
    modifiedAt: Date.now() - 86400000 * 3,
    parent: "downloads",
  },
  pictures: {
    id: "pictures",
    name: "Pictures",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 7,
    parent: "user",
    children: ["vacation", "profile"],
  },
  vacation: {
    id: "vacation",
    name: "vacation.jpg",
    type: "file",
    size: 1024 * 1024 * 2, // 2 MB
    createdAt: Date.now() - 86400000 * 60,
    modifiedAt: Date.now() - 86400000 * 60,
    parent: "pictures",
  },
  profile: {
    id: "profile",
    name: "profile.png",
    type: "file",
    size: 1024 * 500, // 500 KB
    createdAt: Date.now() - 86400000 * 90,
    modifiedAt: Date.now() - 86400000 * 7,
    parent: "pictures",
  },
  desktop: {
    id: "desktop",
    name: "Desktop",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 30,
    modifiedAt: Date.now() - 86400000 * 1,
    parent: "user",
    children: ["shortcut"],
  },
  shortcut: {
    id: "shortcut",
    name: "Browser.lnk",
    type: "file",
    size: 1024 * 1, // 1 KB
    createdAt: Date.now() - 86400000 * 20,
    modifiedAt: Date.now() - 86400000 * 20,
    parent: "desktop",
  },
  bin: {
    id: "bin",
    name: "bin",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 365, // 1 year ago
    modifiedAt: Date.now() - 86400000 * 30,
    parent: "root",
    children: [],
  },
  etc: {
    id: "etc",
    name: "etc",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 365,
    modifiedAt: Date.now() - 86400000 * 30,
    parent: "root",
    children: [],
  },
  var: {
    id: "var",
    name: "var",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 365,
    modifiedAt: Date.now() - 86400000 * 30,
    parent: "root",
    children: [],
  },
  usr: {
    id: "usr",
    name: "usr",
    type: "directory",
    size: 0,
    createdAt: Date.now() - 86400000 * 365,
    modifiedAt: Date.now() - 86400000 * 30,
    parent: "root",
    children: [],
  },
}

export function FileSystemProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<Record<string, FileSystemNode>>(initialFileSystem)
  const [currentDirectory, setCurrentDirectory] = useState<string>("user")
  const [nextId, setNextId] = useState(100) // Starting ID for new files

  // Create a new file or directory
  const createFile = (name: string, type: FileType, content?: string): string | null => {
    // Check if name is valid
    if (!name || name.trim() === "") return null

    // Check if file with same name exists in current directory
    const currentDir = files[currentDirectory]
    if (!currentDir) return null

    const existingFiles = currentDir.children?.map((id) => files[id]) || []
    if (existingFiles.some((file) => file.name === name)) return null

    // Create new file
    const newId = `file_${nextId}`
    const newFile: FileSystemNode = {
      id: newId,
      name,
      type,
      content: type === "file" ? content || "" : undefined,
      size: type === "file" ? (content?.length || 0) * 2 : 0, // Approximate size
      createdAt: Date.now(),
      modifiedAt: Date.now(),
      parent: currentDirectory,
      children: type === "directory" ? [] : undefined,
    }

    // Update parent directory
    const updatedParent = {
      ...currentDir,
      children: [...(currentDir.children || []), newId],
      modifiedAt: Date.now(),
    }

    setFiles((prev) => ({
      ...prev,
      [newId]: newFile,
      [currentDirectory]: updatedParent,
    }))

    setNextId((prev) => prev + 1)
    return newId
  }

  // Delete a file or directory
  const deleteFile = (id: string): boolean => {
    const file = files[id]
    if (!file) return false

    // Can't delete root
    if (id === "root") return false

    // Get parent
    const parentId = file.parent
    if (!parentId) return false

    const parent = files[parentId]
    if (!parent) return false

    // Remove from parent's children
    const updatedParent = {
      ...parent,
      children: parent.children?.filter((childId) => childId !== id) || [],
      modifiedAt: Date.now(),
    }

    // Create updated files object
    const updatedFiles = { ...files }
    updatedFiles[parentId] = updatedParent

    // If it's a directory, recursively delete all children
    if (file.type === "directory" && file.children) {
      const deleteRecursive = (childIds: string[]) => {
        childIds.forEach((childId) => {
          const child = files[childId]
          if (child && child.type === "directory" && child.children) {
            deleteRecursive(child.children)
          }
          delete updatedFiles[childId]
        })
      }

      deleteRecursive(file.children)
    }

    // Delete the file itself
    delete updatedFiles[id]

    // If current directory is being deleted, navigate to parent
    if (id === currentDirectory) {
      setCurrentDirectory(parentId)
    }

    setFiles(updatedFiles)
    return true
  }

  // Rename a file or directory
  const renameFile = (id: string, newName: string): boolean => {
    if (!newName || newName.trim() === "") return false

    const file = files[id]
    if (!file) return false

    // Can't rename root
    if (id === "root") return false

    // Check if name is already taken in the same directory
    const parentId = file.parent
    if (!parentId) return false

    const parent = files[parentId]
    if (!parent) return false

    const siblings = parent.children?.map((childId) => files[childId]) || []
    if (siblings.some((sibling) => sibling.id !== id && sibling.name === newName)) return false

    // Update file
    const updatedFile = {
      ...file,
      name: newName,
      modifiedAt: Date.now(),
    }

    setFiles((prev) => ({
      ...prev,
      [id]: updatedFile,
    }))

    return true
  }

  // Update file content
  const updateFileContent = (id: string, content: string): boolean => {
    const file = files[id]
    if (!file || file.type !== "file") return false

    const updatedFile = {
      ...file,
      content,
      size: content.length * 2, // Approximate size
      modifiedAt: Date.now(),
    }

    setFiles((prev) => ({
      ...prev,
      [id]: updatedFile,
    }))

    return true
  }

  // Move a file or directory to a new parent
  const moveFile = (id: string, newParentId: string): boolean => {
    const file = files[id]
    if (!file) return false

    // Can't move root
    if (id === "root") return false

    // Check if new parent exists and is a directory
    const newParent = files[newParentId]
    if (!newParent || newParent.type !== "directory") return false

    // Check if moving to same directory
    if (file.parent === newParentId) return true

    // Check if moving to a child (would create a cycle)
    if (file.type === "directory") {
      let current = newParentId
      while (current) {
        if (current === id) return false
        current = files[current]?.parent || null
      }
    }

    // Remove from old parent
    const oldParentId = file.parent
    if (oldParentId) {
      const oldParent = files[oldParentId]
      if (oldParent) {
        const updatedOldParent = {
          ...oldParent,
          children: oldParent.children?.filter((childId) => childId !== id) || [],
          modifiedAt: Date.now(),
        }

        setFiles((prev) => ({
          ...prev,
          [oldParentId]: updatedOldParent,
        }))
      }
    }

    // Add to new parent
    const updatedNewParent = {
      ...newParent,
      children: [...(newParent.children || []), id],
      modifiedAt: Date.now(),
    }

    // Update file
    const updatedFile = {
      ...file,
      parent: newParentId,
      modifiedAt: Date.now(),
    }

    setFiles((prev) => ({
      ...prev,
      [newParentId]: updatedNewParent,
      [id]: updatedFile,
    }))

    return true
  }

  // Change current directory
  const changeDirectory = (id: string): boolean => {
    if (!files[id] || files[id].type !== "directory") return false
    setCurrentDirectory(id)
    return true
  }

  // Get contents of a directory
  const getDirectoryContents = (id?: string): FileSystemNode[] => {
    const dirId = id || currentDirectory
    const dir = files[dirId]
    if (!dir || dir.type !== "directory" || !dir.children) return []

    return dir.children.map((childId) => files[childId]).filter(Boolean)
  }

  // Get full path of a file
  const getFilePath = (id: string): string => {
    const file = files[id]
    if (!file) return ""

    const pathParts: string[] = [file.name]
    let currentId = file.parent

    while (currentId) {
      const current = files[currentId]
      if (!current) break
      pathParts.unshift(current.name)
      currentId = current.parent
    }

    return pathParts.join("/")
  }

  // Get file by ID
  const getFileById = (id: string): FileSystemNode | null => {
    return files[id] || null
  }

  return (
    <FileSystemContext.Provider
      value={{
        files,
        currentDirectory,
        createFile,
        deleteFile,
        renameFile,
        updateFileContent,
        moveFile,
        changeDirectory,
        getDirectoryContents,
        getFilePath,
        getFileById,
      }}
    >
      {children}
    </FileSystemContext.Provider>
  )
}

export function useFileSystemContext() {
  const context = useContext(FileSystemContext)
  if (context === undefined) {
    throw new Error("useFileSystemContext must be used within a FileSystemProvider")
  }
  return context
}
