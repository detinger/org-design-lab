import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { navigation, orgTypes, orgDesignConcepts, orgStructures, orgCulture } from './data';
import { Menu, X, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';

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
      case 'culture':
        return <CultureView />;
      case 'comparisons':
        return <ComparisonsView />;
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
          { id: 'culture', title: 'Org Culture', desc: 'Discover the invisible forces that shape how work gets done.' },
          { id: 'comparisons', title: 'Comparisons', desc: 'Compare structures side-by-side to understand trade-offs.' },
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
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex justify-center">
            <div className="relative w-full max-w-sm">
              {/* Water line */}
              <div className="absolute top-1/3 left-0 w-full h-0.5 bg-blue-200 border-t border-dashed border-blue-400 z-0"></div>
              
              <div className="flex flex-col gap-4 relative z-10">
                {/* Artifacts */}
                <div className="bg-indigo-100 border border-indigo-200 p-4 rounded-t-3xl rounded-b-lg text-center shadow-sm mx-8">
                  <span className="font-bold text-indigo-900 block">Artifacts</span>
                  <span className="text-xs text-indigo-700">Visible, but often not decipherable</span>
                </div>
                
                {/* Values */}
                <div className="bg-indigo-200 border border-indigo-300 p-6 rounded-lg text-center shadow-sm mx-4">
                  <span className="font-bold text-indigo-900 block">Espoused Values</span>
                  <span className="text-xs text-indigo-800">Conscious strategies, goals, philosophies</span>
                </div>
                
                {/* Assumptions */}
                <div className="bg-indigo-300 border border-indigo-400 p-8 rounded-b-3xl rounded-t-lg text-center shadow-sm">
                  <span className="font-bold text-indigo-950 block">Basic Assumptions</span>
                  <span className="text-xs text-indigo-900">Unconscious, taken-for-granted beliefs</span>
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
