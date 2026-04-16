import { useState, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { 
  Languages, 
  Database, 
  LayoutDashboard, 
  Settings, 
  Menu, 
  X,
  ChevronRight,
  Bell
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from './lib/utils';

const TranslateWizard = lazy(() => import('./pages/TranslateWizard'));
const KnowledgeBase = lazy(() => import('./pages/KnowledgeBase'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function NavItem({ to, icon: Icon, label, active }: { to: string; icon: any; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
        active 
          ? "bg-brand-600 text-white shadow-lg shadow-brand-200" 
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-white" : "text-slate-400 group-hover:text-slate-600")} />
      <span className="font-medium">{label}</span>
      {active && <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
    </Link>
  );
}

function Sidebar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Mobile Toggle */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Sidebar Content */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 p-6 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-inner">
            <Languages className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">Linguist AI</h1>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem 
            to="/translate" 
            icon={LayoutDashboard} 
            label="Translate" 
            active={location.pathname === '/' || location.pathname.startsWith('/translate')} 
          />
          <NavItem 
            to="/kb" 
            icon={Database} 
            label="Knowledge Base" 
            active={location.pathname.startsWith('/kb')} 
          />
        </nav>

        <div className="pt-6 border-t border-slate-100 space-y-2">
          <NavItem to="/settings" icon={Settings} label="Settings" active={location.pathname === '/settings'} />
          <div className="px-4 py-8 bg-slate-50 rounded-2xl mt-8">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Enterprise Plan</p>
            <p className="text-sm font-medium text-slate-700 mb-4">You've saved 24k tokens this week using KB.</p>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <div className="bg-emerald-500 h-full w-[65%]" />
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function Header() {
  const location = useLocation();
  const path = location.pathname.split('/')[1] || 'Home';
  
  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-8 flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <span>Dashboard</span>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-medium capitalize">
          {path === 'translate' ? 'Traduction' : path === 'kb' ? 'Base de connaissances' : 'Accueil'}
        </span>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-400 hover:text-slate-600 relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
        </button>
        <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold border-2 border-white shadow-sm">
          JF
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 flex">
          <Sidebar />
          <main className="flex-1 lg:ml-72 flex flex-col">
            <Header />
            <div className="p-8 max-w-7xl mx-auto w-full">
              <Suspense fallback={<div className="animate-pulse bg-slate-200 h-96 rounded-3xl" />}>
                <Routes>
                  <Route path="/" element={<TranslateWizard />} />
                  <Route path="/translate/*" element={<TranslateWizard />} />
                  <Route path="/kb" element={<KnowledgeBase />} />
                  <Route path="*" element={<TranslateWizard />} />
                </Routes>
              </Suspense>
            </div>
          </main>
        </div>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
