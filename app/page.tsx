'use client';

import { useState } from 'react';

const FIELDS = [
  { name: 'evChargerType', label: 'EV Charger Type', placeholder: 'Level and amperage', type: 'select', options: ['Level 1 (120V, 12A) — trickle charging', 'Level 2 (240V, 20A) — standard home', 'Level 2 (240V, 30A) — NEMA 14-30', 'Level 2 (240V, 40A) — popular choice', 'Level 2 (240V, 50A) — fast charging', 'Level 2 (240V, 60A+) — high power', 'Wall Connector (Tesla-style)', 'Smart charger with load management'] },
  { name: 'panelAmperage', label: 'Main Panel Amperage', placeholder: 'Total service capacity', type: 'select', options: ['100A — may need upgrade', '150A — check available capacity', '200A — standard home', '225A — high capacity', '400A — large home/commercial'] },
  { name: 'panelBreakerCapacity', label: 'Available Panel Capacity', placeholder: 'Spare breaker slots and capacity', type: 'select', options: ['< 20A — need subpanel or upgrade', '20A available', '30A available', '40A available', '50A available', '60A+ available', 'Unknown — need assessment'] },
  { name: 'distanceFromPanel', label: 'Distance from Panel', placeholder: 'Approximate cable run length', type: 'select', options: ['< 15 feet', '15-30 feet', '30-50 feet', '50-75 feet', '> 75 feet — voltage drop concern'] },
  { name: 'installLocation', label: 'Install Location', placeholder: 'Where will the charger be mounted?', type: 'select', options: ['Garage (interior)', 'Garage (attached)', 'Carport', 'Exterior wall (weather-exposed)', 'On a pole pedestal', 'Basement'] },
  { name: 'budget', label: 'Budget Range', placeholder: 'Installation budget', type: 'select', options: ['DIY budget (< $500)', 'Low-cost professional ($500-1000)', 'Medium ($1000-2000)', 'High-quality ($2000-3000)', 'Premium installation (>$3000)'] },
];

export default function Home() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const handleChange = (name: string, value: string) => setValues(prev => ({ ...prev, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const data = await res.json();
      setResult(data.result || data.error || 'No response.');
    } catch (err: any) { setResult('Error: ' + err.message); }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-gray-100 flex flex-col">
      <header className="border-b border-gray-800 px-6 py-5">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-lg font-bold">⚡</div>
          <div>
            <h1 className="text-xl font-semibold">Home EV Charger Setup Guide</h1>
            <p className="text-sm text-gray-400">Installation guide & electrical code compliance via AI</p>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-8 flex flex-col gap-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 flex flex-col gap-5">
            <h2 className="text-sm font-semibold text-green-400 uppercase tracking-wider">Installation Details</h2>
            {FIELDS.map(field => (
              <div key={field.name} className="flex flex-col gap-2">
                <label className="text-sm font-medium text-gray-300">{field.label}</label>
                {field.type === 'select' ? (
                  <select value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 focus:outline-none focus:border-green-500 transition-colors">
                    <option value="">Select...</option>
                    {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input type="text" value={values[field.name] || ''} onChange={e => handleChange(field.name, e.target.value)} placeholder={field.placeholder} className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-gray-100 placeholder-gray-500 focus:outline-none focus:border-green-500 transition-colors" />
                )}
              </div>
            ))}
          </div>
          <button type="submit" disabled={loading} className="w-full py-4 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg transition-all">
            {loading ? <span className="flex items-center justify-center gap-2"><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>Generating...</span> : 'Generate Setup Guide'}
          </button>
        </form>
        {result && (
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h3 className="font-semibold text-green-400 mb-4">Generated Installation Guide</h3>
            <pre className="whitespace-pre-wrap text-sm text-gray-300 leading-relaxed font-mono">{result}</pre>
          </div>
        )}
      </main>
    </div>
  );
}