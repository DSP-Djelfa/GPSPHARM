
import React, { useState, useEffect } from 'react';
import PharmacistForm from './components/PharmacistForm';
import PharmacistList from './components/PharmacistList';
import { Pharmacist } from './types';
import { dbService } from './services/dbService';
import { analyzePharmacistData } from './services/geminiService';
import { Database, FileJson, BarChart3, Info, Sparkles, Loader2, ListFilter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const App: React.FC = () => {
  const [pharmacists, setPharmacists] = useState<Pharmacist[]>([]);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    // Initialisation depuis notre service simulant SQL
    setPharmacists(dbService.getAll());
  }, []);

  const handleAdd = (p: Pharmacist) => {
    dbService.insert(p);
    setPharmacists(dbService.getAll());
  };

  const handleDelete = (id: string) => {
    if(window.confirm("Supprimer définitivement ce pharmacien de la base ?")) {
      dbService.delete(id);
      setPharmacists(dbService.getAll());
    }
  };

  const runAnalysis = async () => {
    if (pharmacists.length === 0) return;
    setAnalyzing(true);
    const result = await analyzePharmacistData(pharmacists);
    setAnalysis(result || "Erreur lors de l'analyse.");
    setAnalyzing(false);
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(pharmacists, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "pharmaciens_export.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const chartData = [
    { name: 'Total', value: pharmacists.length },
    { name: 'GPS OK', value: pharmacists.filter(p => p.latitude).length },
    { name: 'Complet', value: pharmacists.filter(p => p.email && p.phone).length },
  ];

  const COLORS = ['#2563eb', '#10b981', '#8b5cf6'];

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      {/* Navigation Mobile / Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg text-white">
              <Database size={20} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-slate-800">PharmaSQL</h1>
            </div>
          </div>
          <button 
            onClick={exportData}
            className="p-2 text-slate-500 hover:bg-slate-100 rounded-full"
            title="Exporter les données"
          >
            <FileJson size={20} />
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Formulaire et Stats (Sidebar gauche) */}
          <div className="lg:col-span-4 space-y-6">
            <PharmacistForm onAdd={handleAdd} />
            
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 mb-6 flex items-center gap-2 uppercase tracking-wider">
                <BarChart3 size={16} className="text-blue-500" />
                Statistiques locales
              </h3>
              <div className="h-40 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: '#f8fafc' }} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={30}>
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden group">
              <Sparkles className="absolute -right-2 -top-2 opacity-10" size={80} />
              <h3 className="text-sm font-bold mb-2 flex items-center gap-2 uppercase">
                Analyse Gemini AI
              </h3>
              <p className="text-slate-400 text-xs mb-4">
                Identifiez les zones blanches et la qualité de vos données collectées.
              </p>
              <button 
                onClick={runAnalysis}
                disabled={analyzing || pharmacists.length === 0}
                className="w-full py-3 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {analyzing ? <Loader2 className="animate-spin" size={16} /> : 'ANALYSER LA BASE'}
              </button>
              {analysis && (
                <div className="mt-4 p-3 bg-white/5 rounded-xl text-[11px] text-slate-300 leading-relaxed border border-white/5">
                  {analysis}
                </div>
              )}
            </div>
          </div>

          {/* Liste des pharmaciens (Main area) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <ListFilter size={20} className="text-blue-600" />
                Base de données
              </h2>
              <span className="text-[10px] font-bold text-slate-400 bg-slate-200 px-3 py-1 rounded-full uppercase">
                {pharmacists.length} Pharmaciens
              </span>
            </div>
            <PharmacistList pharmacists={pharmacists} onDelete={handleDelete} />
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-slate-200 py-3 px-5 z-40">
        <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          <Info size={12} />
          Mode hors-ligne : Données SQL locales actives
        </div>
      </footer>
    </div>
  );
};

export default App;
