import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { navigation, orgTypes, orgDesignConcepts, orgStructures, orgCulture, teamTopologiesData, caseStudiesData } from './data';
import { Menu, X, CheckCircle2, XCircle, ArrowRight, Briefcase } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView setActiveTab={setActiveTab} />;
      case 'types':
        return <TypesView />;
      case 'design':
        return <DesignView />;
      case 'structures':
        return <StructuresView />;
      case 'topologies':
        return <TopologiesView />;
      case 'culture':
        return <CultureView />;
      case 'comparisons':
        return <ComparisonsView />;
      case 'casestudies':
        return <CaseStudiesView />;
      default:
        return <OverviewView setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/50 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-100">
          <h1 className="text-xl font-bold tracking-tight text-slate-900">OrgLearn</h1>
          <button className="md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>
        <nav className="p-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="flex items-center justify-between h-16 px-4 bg-white border-b border-slate-200 md:hidden shrink-0">
          <h1 className="text-lg font-bold text-slate-900">OrgLearn</h1>
          <button
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-2 -mr-2 text-slate-600 hover:bg-slate-50 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12">
          <div className="max-w-5xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function OverviewView({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome to OrgLearn</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Organizations are complex systems designed to achieve specific goals. How they are legally formed, designed, and structured profoundly impacts their success, culture, and efficiency.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {[
          { id: 'types', title: 'Legal Types', desc: 'Understand the legal foundations of businesses (LLCs, Corps, etc.).' },
          { id: 'design', title: 'Org Design', desc: 'Learn the core concepts of how organizations are built and managed.' },
          { id: 'structures', title: 'Org Structures', desc: 'Explore common frameworks like Functional, Matrix, and Flat.' },
          { id: 'topologies', title: 'Team Topologies', desc: 'Modern approach to organizing business and technology teams for fast flow.' },
          { id: 'culture', title: 'Org Culture', desc: 'Discover the invisible forces that shape how work gets done.' },
          { id: 'comparisons', title: 'Comparisons', desc: 'Compare structures side-by-side to understand trade-offs.' },
          { id: 'casestudies', title: 'Case Studies', desc: 'Real-world examples from top tech companies like Apple, Google, and Amazon.' },
        ].map((card) => (
          <button
            key={card.id}
            onClick={() => setActiveTab(card.id)}
            className="flex flex-col items-start p-6 text-left bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-indigo-200 transition-all group"
          >
            <h3 className="text-xl font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
              {card.title}
            </h3>
            <p className="mt-2 text-slate-600">{card.desc}</p>
            <div className="mt-4 flex items-center text-sm font-medium text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
              Explore module <ArrowRight className="w-4 h-4 ml-1" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function TypesView() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Legal Organization Types</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Before structuring an organization's people, it must be legally structured. The legal type dictates liability, taxation, and ownership rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {orgTypes.map((type) => (
          <div key={type.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-xl font-semibold text-slate-900 mb-3">{type.name}</h3>
            <p className="text-slate-600 mb-6">{type.description}</p>
            
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-semibold text-emerald-700 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Advantages
                </h4>
                <ul className="space-y-1">
                  {type.pros.map((pro, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <span className="text-emerald-500 mt-0.5">•</span> {pro}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-rose-700 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <XCircle className="w-4 h-4" /> Disadvantages
                </h4>
                <ul className="space-y-1">
                  {type.cons.map((con, i) => (
                    <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                      <span className="text-rose-500 mt-0.5">•</span> {con}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DesignView() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Organizational Design Concepts</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Organizational design is the process of aligning the structure of an organization with its objectives. These six key elements form the foundation of any org structure.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {orgDesignConcepts.map((concept, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 transform origin-bottom scale-y-0 group-hover:scale-y-100 transition-transform duration-300" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">{concept.title}</h3>
            <p className="text-slate-600 mb-4 text-sm leading-relaxed">{concept.description}</p>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">Impact</span>
              <p className="text-sm text-slate-700">{concept.impact}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StructuresView() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Organizational Structures</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          How people and teams are grouped together. Different strategies require different structures to execute effectively.
        </p>
      </div>

      <div className="space-y-6">
        {orgStructures.map((struct) => (
          <div key={struct.id} className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-slate-900 mb-3">{struct.name}</h3>
                <p className="text-slate-600 text-lg mb-4">{struct.description}</p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium mb-6">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                  Best for: {struct.whenToUse}
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-emerald-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Pros
                    </h4>
                    <ul className="space-y-2">
                      {struct.pros.map((pro, i) => (
                        <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5">•</span> {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-rose-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <XCircle className="w-4 h-4" /> Cons
                    </h4>
                    <ul className="space-y-2">
                      {struct.cons.map((con, i) => (
                        <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                          <span className="text-rose-500 mt-0.5">•</span> {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
              
              <div className="w-full md:w-72 shrink-0 bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col justify-center items-center text-center min-h-[200px]">
                <StructureDiagram type={struct.id} />
                <p className="text-xs font-medium text-slate-500 italic mt-4">"{struct.visual}"</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ComparisonsView() {
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Structure Comparisons</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          See how the primary organizational structures stack up against each other across key dimensions.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="p-4 font-semibold text-slate-900 w-1/4">Dimension</th>
              <th className="p-4 font-semibold text-slate-900 w-1/4">Functional</th>
              <th className="p-4 font-semibold text-slate-900 w-1/4">Divisional</th>
              <th className="p-4 font-semibold text-slate-900 w-1/4">Matrix</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            <tr>
              <td className="p-4 font-medium text-slate-900 bg-slate-50/50">Primary Grouping</td>
              <td className="p-4 text-slate-600">By skill / expertise</td>
              <td className="p-4 text-slate-600">By product / market</td>
              <td className="p-4 text-slate-600">Dual (Skill + Product)</td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-900 bg-slate-50/50">Resource Efficiency</td>
              <td className="p-4 text-emerald-600 font-medium">High (No duplication)</td>
              <td className="p-4 text-rose-600 font-medium">Low (Duplicated roles)</td>
              <td className="p-4 text-amber-600 font-medium">Medium (Shared resources)</td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-900 bg-slate-50/50">Responsiveness</td>
              <td className="p-4 text-rose-600 font-medium">Slow</td>
              <td className="p-4 text-emerald-600 font-medium">Fast</td>
              <td className="p-4 text-emerald-600 font-medium">Fast</td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-900 bg-slate-50/50">Chain of Command</td>
              <td className="p-4 text-slate-600">Clear, single manager</td>
              <td className="p-4 text-slate-600">Clear, single manager</td>
              <td className="p-4 text-rose-600 font-medium">Complex, two managers</td>
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-900 bg-slate-50/50">Best Environment</td>
              <td className="p-4 text-slate-600">Stable, few products</td>
              <td className="p-4 text-slate-600">Volatile, many products</td>
              <td className="p-4 text-slate-600">Complex, dynamic</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
        <h3 className="text-lg font-semibold text-indigo-900 mb-2">Key Takeaway</h3>
        <p className="text-indigo-800">
          There is no "perfect" structure. The right choice depends on the organization's strategy, size, environment, and technology. As companies grow and environments change, they often transition from one structure to another (e.g., from Functional to Divisional).
        </p>
      </div>
    </div>
  );
}

function TopologiesView() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Team Topologies</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Developed by Matthew Skelton and Manuel Pais, Team Topologies is a framework for organizing business and technology teams for fast flow, providing a practical, step-by-step, adaptive model for organizational design.
        </p>
      </div>

      {/* Core Concepts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teamTopologiesData.coreConcepts.map((concept, idx) => (
          <div key={idx} className="bg-slate-800 text-white p-6 rounded-2xl shadow-sm">
            <h3 className="text-xl font-bold mb-3 text-indigo-300">{concept.title}</h3>
            <p className="text-slate-300 leading-relaxed">{concept.description}</p>
          </div>
        ))}
      </div>

      {/* 4 Team Types */}
      <div className="space-y-6 pt-8 border-t border-slate-200">
        <h3 className="text-2xl font-bold text-slate-900">The 4 Fundamental Team Types</h3>
        <p className="text-slate-600">To reduce cognitive load and optimize for flow, organizations should restrict themselves to these four team types.</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {teamTopologiesData.teamTypes.map((team) => (
            <div key={team.id} className={`p-6 rounded-2xl border-2 shadow-sm flex flex-col h-full ${team.color}`}>
              <div className="flex items-center gap-4 mb-4">
                <TeamShape type={team.id} />
                <h4 className="text-xl font-bold">{team.name}</h4>
              </div>
              <p className="text-sm mb-6 flex-1 opacity-90">{team.description}</p>
              <div className="flex flex-wrap gap-2">
                {team.characteristics.map((char, i) => (
                  <span key={i} className="px-2.5 py-1 bg-white/60 rounded-full text-xs font-semibold border border-black/5">
                    {char}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3 Interaction Modes */}
      <div className="space-y-6 pt-8 border-t border-slate-200">
        <h3 className="text-2xl font-bold text-slate-900">The 3 Interaction Modes</h3>
        <p className="text-slate-600">How teams interact is just as important as the teams themselves. Well-defined interaction modes prevent communication overhead.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {teamTopologiesData.interactionModes.map((mode, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
              <div className="h-24 flex items-center justify-center mb-4 bg-slate-50 rounded-xl border border-slate-100">
                <InteractionModeVisual mode={mode.name} />
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">{mode.name}</h4>
              <p className="text-sm text-slate-600 mb-4 flex-1">{mode.description}</p>
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-emerald-700">When:</span>
                  <span className="text-slate-600">{mode.whenToUse}</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold text-rose-700">Cost:</span>
                  <span className="text-slate-600">{mode.overhead}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TeamShape({ type }: { type: string }) {
  switch (type) {
    case 'stream':
      return (
        <div className="w-12 h-6 bg-yellow-400 rounded-full flex items-center justify-end pr-1 shadow-sm">
          <ArrowRight className="w-3 h-3 text-yellow-900" />
        </div>
      );
    case 'platform':
      return (
        <div className="w-12 h-6 bg-blue-500 rounded-sm shadow-sm border-b-2 border-blue-700"></div>
      );
    case 'enabling':
      return (
        <div className="w-10 h-10 rounded-full border-2 border-dashed border-fuchsia-500 flex items-center justify-center bg-fuchsia-100">
          <div className="w-4 h-4 rounded-full bg-fuchsia-300"></div>
        </div>
      );
    case 'complicated':
      return (
        <div className="w-10 h-10 bg-orange-500 shadow-sm flex items-center justify-center" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}>
          <div className="w-4 h-4 bg-orange-300 rounded-sm"></div>
        </div>
      );
    default:
      return null;
  }
}

function InteractionModeVisual({ mode }: { mode: string }) {
  if (mode === 'Collaboration') {
    return (
      <div className="flex items-center">
        <div className="w-10 h-10 bg-yellow-300 rounded-full -mr-3 z-10 opacity-80 mix-blend-multiply"></div>
        <div className="w-10 h-10 bg-blue-300 rounded-full -ml-3 z-10 opacity-80 mix-blend-multiply"></div>
      </div>
    );
  }
  if (mode === 'X-as-a-Service') {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="w-12 h-4 bg-yellow-400 rounded-full"></div>
        <div className="w-px h-4 bg-slate-400 relative">
          <div className="absolute -top-1 -left-1 w-2 h-2 border-t-2 border-l-2 border-slate-400 transform rotate-45"></div>
        </div>
        <div className="w-16 h-4 bg-blue-500 rounded-sm"></div>
      </div>
    );
  }
  if (mode === 'Facilitating') {
    return (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-dashed border-fuchsia-400"></div>
        <div className="w-8 border-t-2 border-dashed border-slate-400 relative">
          <div className="absolute -right-1 -top-1.5 w-2.5 h-2.5 border-t-2 border-r-2 border-slate-400 transform rotate-45"></div>
        </div>
        <div className="w-10 h-4 bg-yellow-400 rounded-full"></div>
      </div>
    );
  }
  return null;
}

function CultureView() {
  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Organizational Culture</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Culture is the set of shared values, beliefs, and norms that influence the way employees think, feel, and act. It is the "invisible glue" that holds an organization together.
        </p>
      </div>

      {/* Schein's Iceberg Model */}
      <div className="space-y-6">
        <h3 className="text-2xl font-bold text-slate-900">Levels of Culture (Schein's Iceberg)</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex justify-center items-center min-h-[360px]">
            <div className="relative w-full max-w-xs h-72" style={{ filter: 'drop-shadow(0 10px 15px rgba(0,0,0,0.1))' }}>
              {/* Water line */}
              <div className="absolute top-[30%] left-[-15%] w-[130%] h-0.5 bg-blue-200 border-t-2 border-dashed border-blue-400 z-20"></div>
              <div className="absolute top-[30%] left-[-15%] w-[130%] h-[70%] bg-blue-50/40 z-20 pointer-events-none rounded-b-xl"></div>
              
              <div 
                className="w-full h-full flex flex-col relative z-10 bg-indigo-50"
                style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
              >
                {/* Artifacts */}
                <div className="flex-[1.2] bg-indigo-100 border-b border-indigo-200 flex flex-col items-center justify-end pb-3 px-4 text-center">
                  <span className="font-bold text-indigo-900 text-sm">Artifacts</span>
                </div>
                
                {/* Values */}
                <div className="flex-[1.3] bg-indigo-200 border-b border-indigo-300 flex flex-col items-center justify-center px-6 text-center">
                  <span className="font-bold text-indigo-900 text-sm">Espoused Values</span>
                  <span className="text-[10px] text-indigo-800 mt-0.5 hidden sm:block">Conscious strategies</span>
                </div>
                
                {/* Assumptions */}
                <div className="flex-[1.5] bg-indigo-300 flex flex-col items-center justify-center px-8 text-center pt-2">
                  <span className="font-bold text-indigo-950 text-sm">Basic Assumptions</span>
                  <span className="text-[10px] text-indigo-900 mt-0.5">Unconscious, taken-for-granted beliefs</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            {orgCulture.levels.map((level) => (
              <div key={level.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-lg font-semibold text-slate-900">{level.name}</h4>
                  <span className="text-xs font-medium px-2.5 py-1 bg-slate-100 text-slate-600 rounded-full">
                    {level.visibility}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-3">{level.description}</p>
                <div className="text-xs font-medium text-indigo-600">
                  Changeability: {level.changeability}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Competing Values Framework */}
      <div className="space-y-6 pt-8 border-t border-slate-200">
        <h3 className="text-2xl font-bold text-slate-900">Types of Culture (Competing Values Framework)</h3>
        <p className="text-slate-600">Organizations typically lean towards one of these four cultural quadrants based on their focus (Internal vs. External) and preference for structure (Flexibility vs. Stability).</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {orgCulture.types.map((type, idx) => {
            // Determine colors based on type
            let colorClass = "bg-emerald-50 border-emerald-200 text-emerald-900";
            let badgeClass = "bg-emerald-100 text-emerald-700";
            if (type.name.includes('Adhocracy')) {
              colorClass = "bg-amber-50 border-amber-200 text-amber-900";
              badgeClass = "bg-amber-100 text-amber-700";
            } else if (type.name.includes('Market')) {
              colorClass = "bg-blue-50 border-blue-200 text-blue-900";
              badgeClass = "bg-blue-100 text-blue-700";
            } else if (type.name.includes('Hierarchy')) {
              colorClass = "bg-slate-50 border-slate-200 text-slate-900";
              badgeClass = "bg-slate-200 text-slate-700";
            }

            return (
              <div key={idx} className={`p-6 rounded-2xl border shadow-sm ${colorClass}`}>
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-xl font-bold">{type.name}</h4>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeClass}`}>
                    {type.focus}
                  </span>
                </div>
                <p className="text-sm mb-4 opacity-90">{type.description}</p>
                <div className="text-xs font-medium opacity-75">
                  <strong>Examples:</strong> {type.example}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CaseStudiesView() {
  const [selectedId, setSelectedId] = useState(caseStudiesData[0].id);
  const company = caseStudiesData.find(c => c.id === selectedId) || caseStudiesData[0];

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Tech Giant Case Studies</h2>
        <p className="text-lg text-slate-600 max-w-3xl leading-relaxed">
          Explore how the world's most successful technology companies design their organizations, structure their teams, and cultivate their cultures.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar / Tabs */}
        <div className="w-full lg:w-64 shrink-0 flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {caseStudiesData.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left whitespace-nowrap transition-all ${
                selectedId === c.id 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50'
              }`}
            >
              <div className={`w-6 h-6 rounded flex items-center justify-center text-white font-bold text-xs ${c.logoColor}`}>
                {c.name.charAt(0)}
              </div>
              <span className="font-semibold">{c.name}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-sm ${company.logoColor}`}>
                {company.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900">{company.name}</h3>
                <p className="text-slate-500">{company.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Legal Type</div>
                <div className="font-medium text-slate-900">{company.legalType}</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Org Design</div>
                <div className="font-medium text-slate-900">{company.orgDesign}</div>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Culture</div>
                <div className="font-medium text-slate-900">{company.orgCulture}</div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-bold text-slate-900 mb-3">Organizational Structure</h4>
                <p className="text-slate-600 mb-6 leading-relaxed">{company.structureDetails}</p>
                
                {/* Visualizer */}
                <div className="bg-slate-50 rounded-2xl border border-slate-200 p-6 flex justify-center items-center min-h-[280px] overflow-x-auto">
                  <CompanyStructureVisualizer companyId={company.id} />
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-lg font-bold text-slate-900 mb-3">Team Topologies & Flow</h4>
                <p className="text-slate-600 leading-relaxed">{company.teamTopologies}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CompanyStructureVisualizer({ companyId }: { companyId: string }) {
  if (companyId === 'apple') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-slate-800 text-white font-bold rounded-lg shadow-md z-10">CEO (Tim Cook)</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-4">
          <div className="absolute top-0 left-[10%] right-[10%] h-px bg-slate-300"></div>
          {['Design', 'Hardware', 'Software', 'Services', 'Marketing'].map((dept, i) => (
            <div key={i} className="flex flex-col items-center relative">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className="px-3 py-2 bg-white border-2 border-slate-800 text-slate-800 text-xs font-bold rounded shadow-sm text-center">
                {dept}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-xs">
          Functional structure: SVPs oversee their function across ALL product lines (iPhone, Mac, iPad).
        </div>
      </div>
    );
  }

  if (companyId === 'google') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md z-10">Alphabet Inc.</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-8">
          <div className="absolute top-0 left-[20%] right-[20%] h-px bg-slate-300"></div>
          
          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-3 py-2 bg-white border border-slate-300 text-slate-600 text-xs font-semibold rounded shadow-sm">Waymo</div>
          </div>
          
          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-4 py-2 bg-blue-500 text-white text-sm font-bold rounded shadow-md z-10">Google</div>
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="relative flex justify-between w-[240px]">
              <div className="absolute top-0 left-[15%] right-[15%] h-px bg-slate-300"></div>
              {['Search', 'YouTube', 'Cloud'].map((prod, i) => (
                <div key={i} className="flex flex-col items-center relative">
                  <div className="w-px h-6 bg-slate-300"></div>
                  <div className="px-2 py-1.5 bg-white border-2 border-blue-200 text-blue-800 text-[10px] font-bold rounded shadow-sm text-center">
                    {prod}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-3 py-2 bg-white border border-slate-300 text-slate-600 text-xs font-semibold rounded shadow-sm">DeepMind</div>
          </div>
        </div>
      </div>
    );
  }

  if (companyId === 'amazon') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-orange-500 text-white font-bold rounded-lg shadow-md z-10">CEO</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-4">
          <div className="absolute top-0 left-[15%] right-[15%] h-px bg-slate-300"></div>
          {['AWS', 'Retail', 'Devices'].map((div, i) => (
            <div key={i} className="flex flex-col items-center relative">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className="px-4 py-2 bg-white border-2 border-orange-400 text-orange-800 text-xs font-bold rounded shadow-sm text-center mb-4">
                {div}
              </div>
              {/* Two pizza teams */}
              <div className="grid grid-cols-3 gap-1.5">
                {[...Array(6)].map((_, j) => (
                  <div key={j} className="w-3 h-3 rounded-full bg-orange-300" title="Two-Pizza Team"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-xs">
          Massive divisions broken down into hundreds of autonomous "Two-Pizza Teams" communicating via strict APIs.
        </div>
      </div>
    );
  }

  if (companyId === 'microsoft') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-lg shadow-md z-10">CEO (Satya Nadella)</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-2">
          <div className="absolute top-0 left-[15%] right-[15%] h-px bg-slate-300"></div>
          {[
            { name: 'Cloud & AI', color: 'bg-blue-100 border-blue-300 text-blue-800' },
            { name: 'Experiences & Devices', color: 'bg-emerald-100 border-emerald-300 text-emerald-800' },
            { name: 'Gaming (Xbox)', color: 'bg-green-100 border-green-300 text-green-800' },
            { name: 'LinkedIn', color: 'bg-sky-100 border-sky-300 text-sky-800' }
          ].map((div, i) => (
            <div key={i} className="flex flex-col items-center relative mx-1">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className={`px-2 py-2 border-2 text-[10px] font-bold rounded shadow-sm text-center w-24 ${div.color}`}>
                {div.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (companyId === 'spotify') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 bg-white relative">
          <div className="absolute -top-3 left-4 bg-white px-2 text-xs font-bold text-slate-500 uppercase">Tribe</div>
          
          <div className="relative">
            {/* Chapters (Horizontal) */}
            <div className="absolute top-6 left-0 right-0 h-6 bg-green-100/50 border-y border-green-200 z-0 flex items-center px-2">
              <span className="text-[8px] font-bold text-green-700">Web Chapter</span>
            </div>
            <div className="absolute top-16 left-0 right-0 h-6 bg-green-100/50 border-y border-green-200 z-0 flex items-center px-2">
              <span className="text-[8px] font-bold text-green-700">QA Chapter</span>
            </div>

            {/* Squads (Vertical) */}
            <div className="flex gap-6 pl-20 pr-4 relative z-10">
              {[1, 2, 3].map((squad) => (
                <div key={squad} className="flex flex-col items-center gap-4">
                  <div className="px-3 py-1.5 bg-slate-800 text-white text-[10px] font-bold rounded-full shadow-sm">
                    Squad {squad}
                  </div>
                  <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-sm"></div>
                  <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-sm"></div>
                  <div className="w-4 h-4 rounded-full bg-slate-300 border-2 border-white shadow-sm"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-4 text-[10px] text-slate-400 italic text-center max-w-xs">
          Matrix structure: Squads (vertical) focus on product features. Chapters (horizontal) focus on competency and coaching.
        </div>
      </div>
    );
  }

  if (companyId === 'openai') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-slate-800 text-white font-bold rounded-lg shadow-md z-10 border-2 border-teal-500">Non-Profit Board</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="px-4 py-2 bg-teal-700 text-white text-sm font-bold rounded-lg shadow-md z-10">OpenAI Global, LLC (Capped Profit)</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-8">
          <div className="absolute top-0 left-[15%] right-[15%] h-px bg-slate-300"></div>
          {['Research (AGI)', 'Applied (ChatGPT)', 'Safety & Alignment'].map((dept, i) => (
            <div key={i} className="flex flex-col items-center relative">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className="px-3 py-2 bg-white border-2 border-teal-600 text-teal-900 text-[10px] font-bold rounded shadow-sm text-center w-24">
                {dept}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-xs">
          The non-profit board holds ultimate control over the capped-profit operating entity to ensure alignment with the AGI mission.
        </div>
      </div>
    );
  }

  if (companyId === 'sony') {
    return (
      <div className="flex flex-col items-center min-w-[500px]">
        <div className="px-4 py-2 bg-black text-white font-bold rounded-lg shadow-md z-10">Sony Group Corp (HQ)</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-2">
          <div className="absolute top-0 left-[10%] right-[10%] h-px bg-slate-300"></div>
          {[
            { name: 'Game & Network', color: 'bg-blue-600 text-white' },
            { name: 'Music', color: 'bg-red-600 text-white' },
            { name: 'Pictures', color: 'bg-yellow-500 text-black' },
            { name: 'Ent. Tech & Svcs', color: 'bg-slate-600 text-white' },
            { name: 'Financial', color: 'bg-emerald-600 text-white' }
          ].map((div, i) => (
            <div key={i} className="flex flex-col items-center relative mx-1">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className={`px-2 py-3 text-[9px] font-bold rounded shadow-sm text-center w-20 h-16 flex items-center justify-center ${div.color}`}>
                {div.name}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-sm">
          Highly divisional structure. Each pillar operates almost as its own independent company with its own culture and P&L.
        </div>
      </div>
    );
  }

  if (companyId === 'oracle') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-red-600 text-white font-bold rounded-lg shadow-md z-10">Executive Leadership</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-64">
          <div className="absolute top-0 left-[25%] right-[25%] h-px bg-slate-300"></div>
          
          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-4 py-2 bg-white border-2 border-red-500 text-red-700 text-xs font-bold rounded shadow-sm text-center w-28">
              Global Sales & Marketing
            </div>
            <div className="w-px h-4 bg-slate-300"></div>
            <div className="w-20 h-12 bg-red-50 border border-red-200 rounded text-[8px] flex items-center justify-center text-center p-1 text-red-800">Aggressive Quotas & Regions</div>
          </div>

          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-4 py-2 bg-white border-2 border-slate-500 text-slate-700 text-xs font-bold rounded shadow-sm text-center w-28">
              Engineering & Cloud (OCI)
            </div>
            <div className="w-px h-4 bg-slate-300"></div>
            <div className="w-20 h-12 bg-slate-50 border border-slate-200 rounded text-[8px] flex items-center justify-center text-center p-1 text-slate-600">Database, Apps, Infra</div>
          </div>
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-xs">
          Strong separation between the highly aggressive, revenue-driving sales organization and the core engineering teams.
        </div>
      </div>
    );
  }

  if (companyId === 'meta') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-blue-700 text-white font-bold rounded-lg shadow-md z-10">CEO (Mark Zuckerberg)</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-4">
          <div className="absolute top-0 left-[15%] right-[15%] h-px bg-slate-300"></div>
          {['Facebook', 'Instagram', 'WhatsApp', 'Reality Labs'].map((app, i) => (
            <div key={i} className="flex flex-col items-center relative">
              <div className="w-px h-6 bg-slate-300"></div>
              <div className="px-3 py-2 bg-white border-2 border-blue-400 text-blue-800 text-[10px] font-bold rounded shadow-sm text-center w-20">
                {app}
              </div>
              <div className="w-px h-6 bg-slate-300"></div>
            </div>
          ))}
        </div>
        {/* Shared Infra */}
        <div className="w-[80%] h-12 bg-slate-100 border-2 border-slate-300 rounded-lg flex items-center justify-center shadow-inner mt-0 z-0 relative">
          <span className="text-xs font-bold text-slate-500">Shared Engineering Infrastructure & AI</span>
        </div>
        <div className="mt-4 text-[10px] text-slate-400 italic text-center max-w-xs">
          "Family of Apps" sit on top of a massive, unified engineering and data infrastructure platform.
        </div>
      </div>
    );
  }

  if (companyId === 'tsmc') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-red-700 text-white font-bold rounded-lg shadow-md z-10">Executive Management</div>
        <div className="w-px h-6 bg-slate-300"></div>
        <div className="relative flex justify-between w-full px-8">
          <div className="absolute top-0 left-[20%] right-[20%] h-px bg-slate-300"></div>
          
          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-3 py-2 bg-white border-2 border-red-300 text-red-900 text-xs font-bold rounded shadow-sm text-center w-24">
              R&D (Nodes)
            </div>
            <div className="mt-2 text-[8px] text-slate-500">2nm, 3nm, etc.</div>
          </div>

          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-3 py-2 bg-white border-2 border-slate-400 text-slate-800 text-xs font-bold rounded shadow-sm text-center w-28">
              Fab Operations
            </div>
            <div className="mt-2 text-[8px] text-slate-500">GIGAFAB Facilities</div>
          </div>

          <div className="flex flex-col items-center relative">
            <div className="w-px h-6 bg-slate-300"></div>
            <div className="px-3 py-2 bg-white border-2 border-red-300 text-red-900 text-xs font-bold rounded shadow-sm text-center w-24">
              Customer Success
            </div>
            <div className="mt-2 text-[8px] text-slate-500">Apple, NVIDIA, AMD</div>
          </div>
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-sm">
          Strictly functional and process-driven. R&D develops the technology, Fabs manufacture it, and Customer Success interfaces with fabless designers.
        </div>
      </div>
    );
  }

  if (companyId === 'nvidia') {
    return (
      <div className="flex flex-col items-center min-w-[400px]">
        <div className="px-4 py-2 bg-green-600 text-white font-bold rounded-lg shadow-md z-10 relative">
          CEO (Jensen Huang)
          <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-[8px] text-green-700 font-bold whitespace-nowrap">40+ Direct Reports</div>
        </div>
        <div className="w-px h-8 bg-slate-300"></div>
        
        <div className="relative w-full max-w-md h-24 border-2 border-green-400 rounded-3xl bg-green-50 flex items-center justify-center p-4">
          <div className="absolute -top-3 bg-white px-2 text-[10px] font-bold text-green-600">"One Team" Matrix</div>
          
          <div className="flex flex-wrap justify-center gap-2">
            {['Hardware', 'CUDA/Software', 'Data Center', 'Automotive', 'Gaming', 'AI Models'].map((node, i) => (
              <div key={i} className="px-2 py-1 bg-white border border-green-200 text-green-800 text-[9px] font-bold rounded shadow-sm">
                {node}
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 text-[10px] text-slate-400 italic text-center max-w-sm">
          Extremely flat structure. Jensen Huang manages dozens of direct reports to ensure rapid information flow. The company operates as a highly fluid, interconnected matrix rather than siloed divisions.
        </div>
      </div>
    );
  }

  return null;
}

function StructureDiagram({ type }: { type: string }) {
  switch (type) {
    case 'functional':
      return <TreeDiagram root="CEO" nodes={['Marketing', 'Finance', 'HR']} />;
    case 'divisional':
      return <TreeDiagram root="HQ" nodes={['Product A', 'Product B', 'Product C']} />;
    case 'flat':
      return <TreeDiagram root="Founder" nodes={['Emp 1', 'Emp 2', 'Emp 3', 'Emp 4', 'Emp 5']} isFlat={true} />;
    case 'matrix':
      return <MatrixDiagram />;
    case 'network':
      return <NetworkDiagram />;
    default:
      return null;
  }
}

function TreeDiagram({ root, nodes, isFlat = false }: { root: string, nodes: string[], isFlat?: boolean }) {
  return (
    <div className="flex flex-col items-center w-full py-2">
      <div className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow-sm z-10">{root}</div>
      <div className="w-px h-4 bg-slate-300"></div>
      <div className="relative flex justify-between w-full">
        {/* Horizontal connecting line */}
        <div 
          className="absolute top-0 h-px bg-slate-300" 
          style={{ left: `calc(50% / ${nodes.length})`, right: `calc(50% / ${nodes.length})` }}
        ></div>
        {nodes.map((node, i) => (
          <div key={i} className="flex flex-col items-center relative flex-1">
            <div className="w-px h-4 bg-slate-300"></div>
            <div className={`px-1.5 py-1 bg-white border border-slate-200 text-slate-700 ${isFlat ? 'text-[8px]' : 'text-[10px]'} font-medium rounded shadow-sm whitespace-nowrap text-center z-10 mx-0.5`}>
              {node}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MatrixDiagram() {
  return (
    <div className="flex flex-col items-center w-full py-2">
      <div className="grid grid-cols-4 gap-1.5 w-full max-w-[240px]">
        <div className="col-span-1"></div>
        <div className="col-span-1 text-[8px] font-semibold text-slate-500 text-center">Design</div>
        <div className="col-span-1 text-[8px] font-semibold text-slate-500 text-center">Eng</div>
        <div className="col-span-1 text-[8px] font-semibold text-slate-500 text-center">Sales</div>
        
        <div className="col-span-1 text-[8px] font-semibold text-slate-500 flex items-center justify-end pr-1">Proj A</div>
        <div className="col-span-1 aspect-square bg-indigo-50 border border-indigo-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div></div>
        <div className="col-span-1 aspect-square bg-indigo-50 border border-indigo-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div></div>
        <div className="col-span-1 aspect-square bg-indigo-50 border border-indigo-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div></div>

        <div className="col-span-1 text-[8px] font-semibold text-slate-500 flex items-center justify-end pr-1">Proj B</div>
        <div className="col-span-1 aspect-square bg-emerald-50 border border-emerald-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div></div>
        <div className="col-span-1 aspect-square bg-emerald-50 border border-emerald-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div></div>
        <div className="col-span-1 aspect-square bg-emerald-50 border border-emerald-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div></div>
        
        <div className="col-span-1 text-[8px] font-semibold text-slate-500 flex items-center justify-end pr-1">Proj C</div>
        <div className="col-span-1 aspect-square bg-rose-50 border border-rose-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-rose-400"></div></div>
        <div className="col-span-1 aspect-square bg-rose-50 border border-rose-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-rose-400"></div></div>
        <div className="col-span-1 aspect-square bg-rose-50 border border-rose-200 rounded flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-rose-400"></div></div>
      </div>
    </div>
  );
}

function NetworkDiagram() {
  return (
    <div className="relative w-full h-32 flex items-center justify-center mt-2">
      {/* SVG Lines */}
      <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
        <line x1="50%" y1="50%" x2="20%" y2="20%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />
        <line x1="50%" y1="50%" x2="80%" y2="20%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />
        <line x1="50%" y1="50%" x2="20%" y2="80%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />
        <line x1="50%" y1="50%" x2="80%" y2="80%" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 2" />
      </svg>
      {/* Nodes */}
      <div className="absolute top-[5%] left-[5%] px-1.5 py-1 bg-white border border-slate-200 text-[8px] font-medium rounded shadow-sm z-10">Agency</div>
      <div className="absolute top-[5%] right-[5%] px-1.5 py-1 bg-white border border-slate-200 text-[8px] font-medium rounded shadow-sm z-10">Supplier</div>
      <div className="absolute bottom-[5%] left-[5%] px-1.5 py-1 bg-white border border-slate-200 text-[8px] font-medium rounded shadow-sm z-10">Freelancer</div>
      <div className="absolute bottom-[5%] right-[5%] px-1.5 py-1 bg-white border border-slate-200 text-[8px] font-medium rounded shadow-sm z-10">Consultant</div>
      
      {/* Core */}
      <div className="px-3 py-2 bg-indigo-600 text-white text-[10px] font-bold rounded-full shadow-md z-10">Core</div>
    </div>
  );
}

