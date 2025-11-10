'use client'

import { useState, useEffect } from 'react'
import { Download, Upload, Save, FileText, Database } from 'lucide-react'

interface Blueprint {
  id: string
  name: string
  instructionalRuleset: string
  knowledgeCompendium: string
  kcsFormat: 'json' | 'jsonl'
  createdAt: string
  updatedAt: string
}

export default function AIBlueprintOrganizer() {
  const [blueprints, setBlueprintS] = useState<Blueprint[]>([])
  const [currentBlueprint, setCurrentBlueprint] = useState<Blueprint | null>(null)
  const [irInput, setIrInput] = useState('')
  const [kcsInput, setKcsInput] = useState('')
  const [kcsFormat, setKcsFormat] = useState<'json' | 'jsonl'>('json')
  const [blueprintName, setBlueprintName] = useState('')
  const [showSaved, setShowSaved] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('ai-blueprints')
    if (saved) {
      setBlueprintS(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('ai-blueprints', JSON.stringify(blueprints))
  }, [blueprints])

  const convertToMarkdown = (text: string): string => {
    let markdown = text

    // Convert headers
    markdown = markdown.replace(/^# (.+)$/gm, '# $1')
    markdown = markdown.replace(/^## (.+)$/gm, '## $1')

    // Add emphasis to key sections
    markdown = markdown.replace(/\b(Persona|Behavior|Rules|Guidelines|Instructions):/gi, '**$1:**')

    // Convert lists
    markdown = markdown.replace(/^- /gm, '- ')
    markdown = markdown.replace(/^\* /gm, '- ')
    markdown = markdown.replace(/^(\d+)\. /gm, '$1. ')

    // Add code blocks for technical content
    markdown = markdown.replace(/`([^`]+)`/g, '`$1`')

    return markdown
  }

  const chunkKCS = (text: string, chunkSize: number = 500): Array<{chunk: string, metadata: any}> => {
    const words = text.split(/\s+/)
    const chunks: Array<{chunk: string, metadata: any}> = []

    for (let i = 0; i < words.length; i += chunkSize) {
      const chunkWords = words.slice(i, i + chunkSize)
      const chunkText = chunkWords.join(' ')

      chunks.push({
        chunk: chunkText,
        metadata: {
          chunkId: `chunk_${i / chunkSize}`,
          startIndex: i,
          endIndex: Math.min(i + chunkSize, words.length),
          wordCount: chunkWords.length,
          charCount: chunkText.length,
          timestamp: new Date().toISOString()
        }
      })
    }

    return chunks
  }

  const processKCS = (text: string, format: 'json' | 'jsonl'): string => {
    const chunks = chunkKCS(text)

    if (format === 'json') {
      return JSON.stringify({
        knowledgeBase: chunks,
        totalChunks: chunks.length,
        processedAt: new Date().toISOString()
      }, null, 2)
    } else {
      return chunks.map(chunk => JSON.stringify(chunk)).join('\n')
    }
  }

  const saveBlueprint = () => {
    if (!blueprintName.trim() || !irInput.trim()) {
      alert('Please provide a name and Instructional Ruleset')
      return
    }

    const blueprint: Blueprint = {
      id: currentBlueprint?.id || Date.now().toString(),
      name: blueprintName,
      instructionalRuleset: convertToMarkdown(irInput),
      knowledgeCompendium: kcsInput,
      kcsFormat,
      createdAt: currentBlueprint?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    if (currentBlueprint) {
      setBlueprintS(blueprints.map(b => b.id === blueprint.id ? blueprint : b))
    } else {
      setBlueprintS([...blueprints, blueprint])
    }

    setShowSaved(true)
    setTimeout(() => setShowSaved(false), 2000)
  }

  const loadBlueprint = (blueprint: Blueprint) => {
    setCurrentBlueprint(blueprint)
    setBlueprintName(blueprint.name)
    setIrInput(blueprint.instructionalRuleset)
    setKcsInput(blueprint.knowledgeCompendium)
    setKcsFormat(blueprint.kcsFormat)
  }

  const newBlueprint = () => {
    setCurrentBlueprint(null)
    setBlueprintName('')
    setIrInput('')
    setKcsInput('')
    setKcsFormat('json')
  }

  const exportBlueprint = () => {
    if (!currentBlueprint && !blueprintName) {
      alert('Please save the blueprint first')
      return
    }

    const blueprint = currentBlueprint || {
      name: blueprintName,
      instructionalRuleset: convertToMarkdown(irInput),
      knowledgeCompendium: kcsInput,
      kcsFormat
    }

    const exportData = {
      name: blueprint.name,
      instructionalRuleset: {
        format: 'markdown',
        content: blueprint.instructionalRuleset
      },
      knowledgeCompendium: {
        format: kcsFormat,
        raw: blueprint.knowledgeCompendium,
        processed: processKCS(blueprint.knowledgeCompendium, kcsFormat)
      },
      exportedAt: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${blueprint.name.replace(/\s+/g, '-')}-blueprint.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importBlueprint = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        setBlueprintName(data.name)
        setIrInput(data.instructionalRuleset.content || data.instructionalRuleset)
        setKcsInput(data.knowledgeCompendium.raw || data.knowledgeCompendium)
        setKcsFormat(data.knowledgeCompendium.format || 'json')
      } catch (error) {
        alert('Error importing blueprint file')
      }
    }
    reader.readAsText(file)
  }

  const exportKCSProcessed = () => {
    if (!kcsInput) {
      alert('Please enter Knowledge Compendium content first')
      return
    }

    const processed = processKCS(kcsInput, kcsFormat)
    const blob = new Blob([processed], { type: kcsFormat === 'json' ? 'application/json' : 'application/x-ndjson' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `knowledge-base.${kcsFormat}`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">AI Model Blueprint Organizer</h2>
        <div className="flex gap-2">
          <button
            onClick={newBlueprint}
            className="px-4 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors text-sm"
          >
            New Blueprint
          </button>
          <button
            onClick={saveBlueprint}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors flex items-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
          <button
            onClick={exportBlueprint}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center gap-2 text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <label className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors flex items-center gap-2 cursor-pointer text-sm">
            <Upload className="w-4 h-4" />
            Import
            <input
              type="file"
              accept=".json"
              onChange={importBlueprint}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {showSaved && (
        <div className="mb-4 p-3 bg-green-500 text-white rounded-lg text-center font-semibold">
          Blueprint Saved Successfully!
        </div>
      )}

      <div className="mb-6">
        <label className="block text-white text-sm font-semibold mb-2">
          Blueprint Name
        </label>
        <input
          type="text"
          value={blueprintName}
          onChange={(e) => setBlueprintName(e.target.value)}
          placeholder="Enter blueprint name..."
          className="w-full px-4 py-2 rounded-lg bg-white/90 backdrop-blur-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-white text-sm font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Instructional Ruleset (IR)
            </label>
            <span className="text-xs text-gray-300">Auto-converts to Markdown</span>
          </div>
          <textarea
            value={irInput}
            onChange={(e) => setIrInput(e.target.value)}
            placeholder="Enter persona, behavior, rules, guidelines...&#10;&#10;Example:&#10;# Persona&#10;You are a helpful AI assistant...&#10;&#10;## Behavior&#10;- Always be polite&#10;- Provide clear explanations"
            className="w-full h-96 px-4 py-3 rounded-lg bg-white/90 backdrop-blur-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm"
          />
          <p className="text-xs text-gray-300 mt-2">
            This will be automatically converted to Markdown format on save
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-white text-sm font-semibold flex items-center gap-2">
              <Database className="w-4 h-4" />
              Knowledge Compendium Synthesis (KCS)
            </label>
            <div className="flex items-center gap-2">
              <select
                value={kcsFormat}
                onChange={(e) => setKcsFormat(e.target.value as 'json' | 'jsonl')}
                className="px-3 py-1 rounded bg-white/90 text-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="json">JSON</option>
                <option value="jsonl">JSONL</option>
              </select>
              <button
                onClick={exportKCSProcessed}
                className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 transition-colors"
              >
                Export Processed
              </button>
            </div>
          </div>
          <textarea
            value={kcsInput}
            onChange={(e) => setKcsInput(e.target.value)}
            placeholder="Enter knowledge base content...&#10;&#10;This will be automatically:&#10;- Chunked into manageable pieces&#10;- Tagged with metadata&#10;- Formatted as JSON or JSONL&#10;&#10;Example knowledge:&#10;The company was founded in 2020...&#10;Our main product features include..."
            className="w-full h-96 px-4 py-3 rounded-lg bg-white/90 backdrop-blur-sm text-gray-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono text-sm"
          />
          <p className="text-xs text-gray-300 mt-2">
            Auto-chunked with metadata mapping in {kcsFormat.toUpperCase()} format
          </p>
        </div>
      </div>

      <div className="border-t border-white/20 pt-6">
        <h3 className="text-lg font-semibold text-white mb-4">Saved Blueprints</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {blueprints.length === 0 ? (
            <p className="text-gray-400 col-span-full text-center py-8">
              No saved blueprints yet. Create one above!
            </p>
          ) : (
            blueprints.map(blueprint => (
              <div
                key={blueprint.id}
                onClick={() => loadBlueprint(blueprint)}
                className="bg-white/20 backdrop-blur-sm p-4 rounded-lg cursor-pointer hover:bg-white/30 transition-all border-2 border-transparent hover:border-purple-400"
              >
                <h4 className="font-semibold text-white mb-2">{blueprint.name}</h4>
                <p className="text-xs text-gray-300">
                  Updated: {new Date(blueprint.updatedAt).toLocaleDateString()}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Format: {blueprint.kcsFormat.toUpperCase()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
