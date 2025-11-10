'use client'

import { useState, useEffect } from 'react'
import { Trash2, GripVertical } from 'lucide-react'

interface Task {
  id: string
  text: string
  quadrant: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'
}

export default function EisenhowerMatrix() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [inputText, setInputText] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem('eisenhower-tasks')
    if (saved) {
      setTasks(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('eisenhower-tasks', JSON.stringify(tasks))
  }, [tasks])

  const analyzeTaskUrgency = (text: string): Task['quadrant'] => {
    const lowerText = text.toLowerCase()

    const urgentKeywords = ['urgent', 'asap', 'immediately', 'now', 'today', 'deadline', 'critical', 'emergency', 'quick', 'hurry']
    const importantKeywords = ['important', 'strategic', 'goal', 'plan', 'develop', 'learn', 'improve', 'build', 'create', 'design']
    const notImportantKeywords = ['trivial', 'minor', 'small', 'easy', 'simple', 'check', 'browse', 'scroll']

    const isUrgent = urgentKeywords.some(keyword => lowerText.includes(keyword))
    const isImportant = importantKeywords.some(keyword => lowerText.includes(keyword))
    const isNotImportant = notImportantKeywords.some(keyword => lowerText.includes(keyword))

    if (isUrgent && (isImportant || !isNotImportant)) {
      return 'urgent-important'
    } else if (!isUrgent && isImportant) {
      return 'not-urgent-important'
    } else if (isUrgent && (isNotImportant || !isImportant)) {
      return 'urgent-not-important'
    } else {
      return 'not-urgent-not-important'
    }
  }

  const addTask = () => {
    if (!inputText.trim()) return

    const newTask: Task = {
      id: Date.now().toString(),
      text: inputText,
      quadrant: analyzeTaskUrgency(inputText)
    }

    setTasks([...tasks, newTask])
    setInputText('')
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id))
  }

  const moveTask = (id: string, newQuadrant: Task['quadrant']) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, quadrant: newQuadrant } : task
    ))
  }

  const getTasksByQuadrant = (quadrant: Task['quadrant']) => {
    return tasks.filter(task => task.quadrant === quadrant)
  }

  const QuadrantBox = ({
    quadrant,
    title,
    subtitle,
    color
  }: {
    quadrant: Task['quadrant']
    title: string
    subtitle: string
    color: string
  }) => {
    const quadrantTasks = getTasksByQuadrant(quadrant)

    return (
      <div
        className={`${color} rounded-lg p-4 min-h-[250px] flex flex-col`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const taskId = e.dataTransfer.getData('taskId')
          moveTask(taskId, quadrant)
        }}
      >
        <div className="mb-3">
          <h3 className="font-bold text-lg text-white">{title}</h3>
          <p className="text-sm text-gray-200 opacity-90">{subtitle}</p>
        </div>
        <div className="flex-1 space-y-2">
          {quadrantTasks.map(task => (
            <div
              key={task.id}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('taskId', task.id)}
              className="bg-white/90 backdrop-blur-sm p-3 rounded shadow-md cursor-move hover:bg-white transition-all group"
            >
              <div className="flex items-start gap-2">
                <GripVertical className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                <p className="flex-1 text-sm text-gray-800">{task.text}</p>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl">
      <div className="mb-6">
        <label className="block text-white text-sm font-semibold mb-2">
          Add New Task
        </label>
        <div className="flex gap-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && addTask()}
            placeholder="Type your task here... (AI will auto-categorize based on urgency)"
            className="flex-1 px-4 py-3 rounded-lg bg-white/90 backdrop-blur-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={addTask}
            className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors shadow-lg"
          >
            Add Task
          </button>
        </div>
        <p className="text-xs text-gray-300 mt-2">
          Pro tip: Include keywords like "urgent", "important", "strategic" to help categorization
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <QuadrantBox
          quadrant="urgent-important"
          title="DO FIRST"
          subtitle="Urgent & Important"
          color="bg-gradient-to-br from-red-500 to-red-600"
        />
        <QuadrantBox
          quadrant="not-urgent-important"
          title="SCHEDULE"
          subtitle="Not Urgent & Important"
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <QuadrantBox
          quadrant="urgent-not-important"
          title="DELEGATE"
          subtitle="Urgent & Not Important"
          color="bg-gradient-to-br from-yellow-500 to-yellow-600"
        />
        <QuadrantBox
          quadrant="not-urgent-not-important"
          title="ELIMINATE"
          subtitle="Not Urgent & Not Important"
          color="bg-gradient-to-br from-gray-500 to-gray-600"
        />
      </div>

      <div className="mt-6 text-center text-sm text-gray-300">
        <p>Total Tasks: {tasks.length} | Drag and drop to rearrange between quadrants</p>
      </div>
    </div>
  )
}
