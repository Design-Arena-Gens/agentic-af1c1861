'use client'

import { useState } from 'react'
import EisenhowerMatrix from './components/EisenhowerMatrix'
import AIBlueprintOrganizer from './components/AIBlueprintOrganizer'

export default function Home() {
  const [activeTab, setActiveTab] = useState<'matrix' | 'blueprint'>('matrix')

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white text-center mb-8 drop-shadow-lg">
          Task Matrix & AI Blueprint Organizer
        </h1>

        <div className="flex justify-center gap-4 mb-8">
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'matrix'
                ? 'bg-purple-600 text-white shadow-lg scale-105'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            Eisenhower Matrix
          </button>
          <button
            onClick={() => setActiveTab('blueprint')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'blueprint'
                ? 'bg-purple-600 text-white shadow-lg scale-105'
                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
            }`}
          >
            AI Blueprint
          </button>
        </div>

        {activeTab === 'matrix' ? <EisenhowerMatrix /> : <AIBlueprintOrganizer />}
      </div>
    </main>
  )
}
