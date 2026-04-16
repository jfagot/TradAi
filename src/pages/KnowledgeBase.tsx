import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Edit2, 
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Database,
  Plus,
  FileUp,
  AlertTriangle,
  Loader2,
  Settings2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kbApi, KbEntry } from '../lib/api';
import { cn } from '../lib/utils';
import dayjs from 'dayjs';

export default function KnowledgeBase() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [isImporting, setIsImporting] = useState(false);

  const { data: entries, isLoading } = useQuery({
    queryKey: ['kb-entries', search, page],
    queryKeyHashFn: () => `kb-entries-${search}-${page}`,
    queryFn: () => kbApi.getEntries({ search, page })
  });

  const { data: totalCount } = useQuery({
    queryKey: ['kb-count'],
    queryFn: kbApi.getCount
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => kbApi.deleteEntry(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['kb-entries'] })
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Knowledge Base</h2>
          <p className="text-slate-500 mt-2">Manage your translation memory to reduce LLM costs.</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsImporting(true)}
            className="bg-white border border-slate-200 text-slate-700 h-12 px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <FileUp className="w-4 h-4" />
            Import .sdltm
          </button>
          <button className="bg-brand-600 text-white h-12 px-6 rounded-xl font-bold flex items-center gap-2 hover:bg-brand-700 transition-colors shadow-lg shadow-brand-200">
            <Plus className="w-4 h-4" />
            New Entry
          </button>
        </div>
      </header>

      {/* Bento Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 text-brand-600 mb-4">
            <Database className="w-5 h-5" />
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Total Entries</h4>
          </div>
          <p className="text-4xl font-black text-slate-900">{totalCount || 0}</p>
          <p className="text-slate-400 text-sm mt-1">Unique segments stored</p>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-3 text-emerald-600 mb-4">
            <Download className="w-5 h-5" />
            <h4 className="font-bold text-slate-900 uppercase tracking-wider text-xs">Source Files</h4>
          </div>
          <p className="text-4xl font-black text-slate-900">12</p>
          <p className="text-slate-400 text-sm mt-1">Imported memories</p>
        </div>
        <div className="bg-brand-600 p-6 rounded-3xl shadow-lg shadow-brand-200 text-white">
          <div className="flex items-center gap-3 text-brand-200 mb-4">
            <Settings2 className="w-5 h-5" />
            <h4 className="font-bold uppercase tracking-wider text-xs text-white">Global Savings</h4>
          </div>
          <p className="text-4xl font-black">~1.2M</p>
          <p className="text-brand-100 text-sm mt-1">Tokens saved per year</p>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search source or target segment..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-11 bg-slate-50 border border-slate-100 rounded-xl pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
            />
          </div>
          <div className="flex items-center gap-3">
            <button className="h-11 px-4 bg-slate-50 text-slate-600 rounded-xl border border-slate-100 flex items-center gap-2 hover:bg-slate-100 transition-colors text-sm font-bold">
              <Filter className="w-4 h-4" />
              Languages
            </button>
            <button className="h-11 px-4 text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 transition-colors text-sm font-bold">
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Source</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Target</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pair</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Origin</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="px-6 py-8">
                      <div className="h-4 bg-slate-100 rounded-full w-full" />
                    </td>
                  </tr>
                ))
              ) : entries?.length ? (
                entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-5">
                      <p className="text-sm font-semibold text-slate-900 max-w-xs">{entry.source}</p>
                    </td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-medium text-slate-600 max-w-xs">{entry.target}</p>
                    </td>
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 text-brand-700 uppercase">
                        {entry.sourceLang} → {entry.targetLang}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-400 font-medium">
                      {entry.importedFrom}
                    </td>
                    <td className="px-6 py-5 text-sm text-slate-400 font-medium">
                      {dayjs(entry.createdAt).format('MMM DD, YYYY')}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteMutation.mutate(entry.id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <Database className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                    <p className="text-slate-400 font-medium">No segments found in the database.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-slate-50/50 flex items-center justify-between border-t border-slate-100">
          <p className="text-sm text-slate-500 font-medium font-medium">
            Showing 1 to 10 of <span className="text-slate-900 font-bold">{totalCount}</span> entries
          </p>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1">
              <span className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-brand-200">
                {page + 1}
              </span>
            </div>
            <button 
              onClick={() => setPage(p => p + 1)}
              disabled={entries && entries.length < 10}
              className="p-2 text-slate-400 hover:text-slate-600 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Import Modal Mockup */}
      {isImporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] p-10 relative shadow-2xl">
            <button 
              onClick={() => setIsImporting(false)}
              className="absolute top-8 right-8 text-slate-400 hover:text-slate-600"
            >
              <Plus className="w-6 h-6 rotate-45" />
            </button>
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-slate-900">Import .sdltm</h3>
              <p className="text-slate-500 mt-1">Save time by syncing your existing memories.</p>
            </div>
            
            <div className="border-2 border-dashed border-slate-200 rounded-3xl p-12 text-center mb-8 flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 mb-6">
                <FileUp className="w-8 h-8" />
              </div>
              <p className="text-slate-600 font-bold">Drop your file here</p>
              <p className="text-slate-400 text-sm mt-1">Max 50MB per file</p>
            </div>

            <div className="bg-amber-50 rounded-2xl p-6 border border-amber-100 flex items-start gap-4 text-amber-800 text-sm">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Important</p>
                <p className="opacity-80">
                  The import replaces identical existing segments if the target language is the same.
                </p>
              </div>
            </div>

            <div className="mt-10 flex gap-4">
              <button 
                onClick={() => setIsImporting(false)}
                className="flex-1 h-14 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button className="flex-1 h-14 bg-brand-600 text-white rounded-2xl font-bold shadow-lg shadow-brand-200 hover:bg-brand-700 transition-colors">
                Start Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
