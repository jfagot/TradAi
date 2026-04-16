import { useState, useEffect } from 'react';
import { 
  Upload, 
  FileText, 
  ChevronRight, 
  CheckCircle2, 
  Settings2, 
  ArrowRight,
  Loader2,
  Database,
  BrainCircuit,
  Download,
  Check,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { translationApi, TranslationJob } from '../lib/api';
import { useMutation } from '@tanstack/react-query';

export default function TranslateWizard() {
  const [jobId, setJobId] = useState<string | null>(null);
  const [currentJob, setCurrentJob] = useState<TranslationJob | null>(null);
  
  // Polling for job status
  useEffect(() => {
    let interval: any;
    const isTerminal = (s?: string) => s === 'completed' || s === 'failed' || s === 'pending_review';
    
    if (jobId && (!currentJob || !isTerminal(currentJob.status))) {
      interval = setInterval(async () => {
        try {
          const data = await translationApi.getJob(jobId);
          setCurrentJob(data);
        } catch (e) {
          console.error("Polling error", e);
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [jobId, currentJob?.status]);

  const handleJobCreated = (id: string, job: TranslationJob) => {
    setJobId(id);
    setCurrentJob(job);
  };

  const reset = () => {
    setJobId(null);
    setCurrentJob(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-10 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Assistant de Traduction</h2>
          <p className="text-slate-500 mt-2">Traduisez vos fichiers Excel marketing via LLM & KB.</p>
        </div>
        {jobId && (
          <button 
            onClick={reset}
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 underline underline-offset-4"
          >
            Nouvelle traduction
          </button>
        )}
      </header>

      <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 border border-slate-100 p-8 min-h-[500px] flex flex-col">
        {renderStep()}
      </div>
    </div>
  );

  function renderStep() {
    if (!jobId) {
      return <StepUpload onNext={handleJobCreated} />;
    }

    if (currentJob?.status === 'awaiting_column_review') {
      return <StepColumns job={currentJob} onNext={(job) => setCurrentJob(job)} />;
    }

    if (currentJob?.status === 'translating' || currentJob?.status === 'finalizing') {
      return <StepProgress job={currentJob} />;
    }

    if (currentJob?.status === 'pending_review' || currentJob?.status === 'completed') {
      return <StepReview job={currentJob} onReset={reset} />;
    }

    if (currentJob?.status === 'failed') {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
          <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 mb-2">Une erreur est survenue</h3>
          <p className="text-slate-500 mb-8 max-w-sm">{currentJob.error || "Le service de traduction n'a pas pu traiter votre fichier."}</p>
          <button onClick={reset} className="bg-slate-900 text-white px-8 h-12 rounded-xl font-bold">Réessayer</button>
        </div>
      );
    }

    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <Loader2 className="w-12 h-12 text-brand-600 animate-spin mb-4" />
        <p className="text-slate-500 font-medium">Initialisation de votre espace de travail...</p>
      </div>
    );
  }
}

// --- SUB-COMPONENTS ---

function StepUpload({ onNext }: { onNext: (id: string, job: TranslationJob) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('fr');
  
  const createJob = useMutation({
    mutationFn: (fd: FormData) => translationApi.createJob(fd),
    onSuccess: (data) => onNext(data.jobId, data)
  });

  const handleSubmit = () => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('sourceLang', sourceLang);
    fd.append('targetLang', targetLang);
    createJob.mutate(fd);
  };

  return (
    <div className="flex-1 flex flex-col">
      <div className="mb-10 bg-brand-50 rounded-2xl p-6 border border-brand-100 flex items-center gap-4">
        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-600 shadow-sm">
          <Upload className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-slate-900">Upload du document</h4>
          <p className="text-sm text-slate-500">Déposez votre fichier .xlsx pour l'analyser.</p>
        </div>
      </div>

      <div 
        className={cn(
          "flex-1 border-2 border-dashed rounded-[1.5rem] transition-all flex flex-col items-center justify-center p-12 mb-8 group cursor-pointer",
          file ? "border-brand-500 bg-brand-50/30" : "border-slate-200 hover:border-brand-400 hover:bg-slate-50/50"
        )}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
        }}
        onClick={() => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.xlsx,.xls';
          input.onchange = (e) => {
            const files = (e.target as HTMLInputElement).files;
            if (files?.[0]) setFile(files[0]);
          };
          input.click();
        }}
      >
        <div className={cn(
          "w-20 h-20 rounded-3xl flex items-center justify-center transition-transform group-hover:scale-110",
          file ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
        )}>
          {file ? <CheckCircle2 className="w-10 h-10" /> : <FileText className="w-10 h-10" />}
        </div>
        <p className="mt-6 text-slate-600 font-medium text-lg">
          {file ? file.name : "Cliquez ou glissez votre Excel"}
        </p>
        <p className="text-slate-400 text-sm mt-1">Formats supportés : .xlsx, .xls</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-10">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Langue Source</label>
          <select 
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="w-full h-14 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
          >
            <option value="en">Anglais (Global)</option>
            <option value="fr">Français (France)</option>
            <option value="de">Allemand</option>
            <option value="es">Espagnol</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700 ml-1">Langue de Destination</label>
          <select 
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value)}
            className="w-full h-14 bg-slate-50 border border-slate-200 rounded-xl px-4 font-medium focus:ring-2 focus:ring-brand-500 outline-none transition-shadow"
          >
            <option value="fr">Français (France)</option>
            <option value="en">Anglais (Global)</option>
            <option value="it">Italien</option>
            <option value="es">Espagnol</option>
          </select>
        </div>
      </div>

      <button 
        disabled={!file || createJob.isPending}
        onClick={handleSubmit}
        className="w-full h-16 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-2xl font-bold text-lg shadow-lg shadow-brand-200 flex items-center justify-center gap-3 transition-all"
      >
        {createJob.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Demander l'analyse"}
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}

function StepColumns({ job, onNext }: { job: TranslationJob; onNext: (job: TranslationJob) => void }) {
  const [selected, setSelected] = useState<number[]>(
    job.columns.filter(c => c.translatable).map(c => c.index)
  );

  const toggleColumn = (idx: number) => {
    setSelected(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  };

  const submitColumns = useMutation({
    mutationFn: () => translationApi.submitColumns(job.jobId, selected),
    onSuccess: () => onNext({ ...job, status: 'translating' })
  });

  return (
    <div className="flex-1 flex flex-col">
      <div className="mb-10 bg-amber-50 rounded-2xl p-6 border border-amber-100 flex items-center gap-4 text-amber-800">
        <Settings2 className="w-6 h-6" />
        <p className="font-medium">
          Dites-nous quelles colonnes contiennent du texte à traduire. Nous avons pré-sélectionné les meilleures candidates.
        </p>
      </div>

      <div className="flex-1 grid gap-4 overflow-y-auto max-h-[400px] mb-8 pr-2 custom-scrollbar">
        {job.columns.map(col => (
          <div 
            key={col.index}
            onClick={() => toggleColumn(col.index)}
            className={cn(
              "p-5 rounded-2xl border-2 transition-all cursor-pointer flex items-center gap-6",
              selected.includes(col.index) 
                ? "border-brand-500 bg-brand-50/50" 
                : "border-slate-100 bg-slate-50/30 hover:border-slate-300"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center transition-all",
              selected.includes(col.index) ? "bg-brand-600 text-white" : "bg-white border border-slate-200 text-transparent"
            )}>
              <Check className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h5 className="font-bold text-slate-900 truncate max-w-md">{col.header}</h5>
              <div className="flex items-center gap-2 mt-1">
                 <span className={cn(
                    "text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider",
                    col.translatable ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500"
                  )}>
                    {col.translatable ? 'Suggérée' : 'Technique'}
                  </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-6 border-t border-slate-100">
        <p className="text-sm font-medium text-slate-500">
          <span className="text-slate-900 font-bold">{selected.length}</span> colonnes sélectionnées
        </p>
        <button 
          disabled={selected.length === 0 || submitColumns.isPending}
          onClick={() => submitColumns.mutate()}
          className="bg-brand-600 hover:bg-brand-700 text-white px-10 h-14 rounded-xl font-bold shadow-lg shadow-brand-200 flex items-center gap-3 transition-all disabled:bg-slate-200 disabled:shadow-none"
        >
          {submitColumns.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Lancer la traduction"}
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function StepProgress({ job }: { job: TranslationJob }) {
  const { total, kb, llm, message } = job.progress;
  
  return (
    <div className="flex-1 flex flex-col items-center justify-center space-y-12">
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90">
          <circle 
            cx="96" cy="96" r="80" 
            className="stroke-slate-100 fill-none" 
            strokeWidth="12" 
          />
          <motion.circle 
            cx="96" cy="96" r="80" 
            className="stroke-brand-600 fill-none" 
            strokeWidth="12" 
            strokeDasharray="502.6"
            strokeDashoffset={502.6 - (502.6 * total) / 100}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-black text-slate-900">{Math.round(total)}%</span>
          <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">{job.status === 'finalizing' ? 'Finalisation' : 'Traitement'}</span>
        </div>
      </div>

      <div className="max-w-md w-full grid grid-cols-2 gap-6">
        <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
          <Database className="w-6 h-6 text-emerald-600 mx-auto mb-3" />
          <h6 className="text-xs font-bold text-emerald-800 uppercase tracking-widest mb-1">Mémoire (KB)</h6>
          <p className="text-xl font-black text-emerald-900">{Math.round(kb)}%</p>
        </div>
        <div className="p-6 bg-violet-50 rounded-2xl border border-violet-100 text-center">
          <BrainCircuit className="w-6 h-6 text-violet-600 mx-auto mb-3" />
          <h6 className="text-xs font-bold text-violet-800 uppercase tracking-widest mb-1">Intelligence LLM</h6>
          <p className="text-xl font-black text-violet-900">{Math.round(llm)}%</p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-slate-600 font-medium italic">"{message || "Linguist AI analyse et traduit vos segments..."}"</p>
        <div className="flex gap-1">
          <motion.div initial={{ scale: 1 }} animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-brand-400 rounded-full" />
          <motion.div initial={{ scale: 1 }} animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-brand-400 rounded-full" />
          <motion.div initial={{ scale: 1 }} animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-brand-400 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function StepReview({ job, onReset }: { job: TranslationJob; onReset: () => void }) {
  const [upsert, setUpsert] = useState(true);
  const isCompleted = job.status === 'completed';

  return (
    <div className="flex-1 flex flex-col">
      <div className="text-center mb-12">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900">
          {isCompleted ? 'Traduction prête !' : 'Revue en attente'}
        </h3>
        <p className="text-slate-500 mt-2">
          {job.tokenUsage.promptTokens ? `Environ ${job.tokenUsage.promptTokens + (job.tokenUsage.completionTokens || 0)} tokens consommés.` : "Prêt pour la revue finale."}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12 flex-1">
        <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-brand-600 shadow-sm mb-6">
            <Download className="w-8 h-8" />
          </div>
          <h5 className="font-bold text-lg text-slate-900 mb-2">Fichier traduit final</h5>
          <p className="text-sm text-slate-500 mb-8">Document optimisé pour votre catalogue.</p>
          <a 
            href={job.downloads.translated || '#'}
            className={cn(
              "w-full bg-slate-900 text-white h-14 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors hover:bg-slate-800",
              !job.downloads.translated && "opacity-50 pointer-events-none"
            )}
          >
            Télécharger .xlsx
          </a>
        </div>

        <div className="p-8 bg-brand-50 rounded-[2rem] border border-brand-100 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm mb-6">
            <FileText className="w-8 h-8" />
          </div>
          <h5 className="font-bold text-lg text-slate-900 mb-2">Revue Qualité</h5>
          <p className="text-sm text-slate-500 mb-8">Fichier annoté avec scores de confiance.</p>
          <a 
            href={job.downloads.review || '#'}
            className={cn(
              "w-full bg-brand-600 text-white h-14 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors hover:bg-brand-700",
              !job.downloads.review && "opacity-50 pointer-events-none"
            )}
          >
            Fichier de revue
          </a>
        </div>
      </div>

      <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
        {!isCompleted ? (
           <label className="flex items-center gap-3 cursor-pointer group">
            <div 
              onClick={() => setUpsert(!upsert)}
              className={cn(
                "w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors",
                upsert ? "bg-brand-600 border-brand-600 text-white" : "bg-white border-slate-300 group-hover:border-slate-400"
              )}
            >
              {upsert && <Check className="w-4 h-4" />}
            </div>
            <span className="text-sm font-medium text-slate-600">
              Alimenter la KB avec ces corrections
            </span>
          </label>
        ) : <div />}
        
        <button 
          onClick={onReset}
          className="bg-slate-900 text-white px-10 h-14 rounded-xl font-bold"
        >
          {isCompleted ? 'Nouvelle traduction' : 'Valider la revue'}
        </button>
      </div>
    </div>
  );
}
