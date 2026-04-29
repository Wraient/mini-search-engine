import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Activity, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#202124] font-sans">
      
      {/* Top right corner navigation */}
      <div className="flex justify-end items-center p-4 gap-4 text-sm">
        <button onClick={() => navigate('/dashboard')} className="text-[#4d5156] hover:underline flex items-center gap-1">
          <Activity className="w-4 h-4" />
          Engine Room
        </button>
        <div className="w-8 h-8 rounded-full bg-[#1a73e8] text-white flex items-center justify-center font-medium">
          A
        </div>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-4 -mt-20">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-2xl text-center"
        >
          <div className="mb-8 flex justify-center">
             <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-[#e8f0fe] text-[#1967d2] text-xs font-medium tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Computer Engineering • 3rd Year Project</span>
             </div>
          </div>
          
          <h1 className="text-[5.5rem] font-medium tracking-tighter mb-8 flex justify-center items-center select-none">
            <span className="text-[#4285f4]">N</span>
            <span className="text-[#ea4335]">e</span>
            <span className="text-[#fbbc04]">x</span>
            <span className="text-[#4285f4]">u</span>
            <span className="text-[#34a853]">s</span>
          </h1>
          
          <form onSubmit={handleSearch} className="max-w-[584px] mx-auto w-full">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-[#9aa0a6]" />
              </div>
              <input
                type="text"
                className="block w-full pl-12 pr-12 py-3.5 rounded-full border border-[#dfe1e5] bg-white hover:bg-white hover:shadow-[0_1px_6px_rgb(32,33,36,0.28)] focus:bg-white focus:shadow-[0_1px_6px_rgb(32,33,36,0.28)] focus:border-transparent outline-none transition-shadow text-[16px]"
                title="Search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
              {query && (
                <button 
                  type="button" 
                  onClick={() => setQuery('')}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center"
                >
                  <svg className="w-5 h-5 text-[#70757a]" focusable="false" viewBox="0 0 24 24">
                    <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"></path>
                  </svg>
                </button>
              )}
            </div>
            
            <div className="mt-8 flex justify-center gap-3">
              <button
                type="submit"
                className="px-4 py-2 bg-[#f8f9fa] border border-[#f8f9fa] hover:border-[#dadce0] hover:shadow-sm text-[#3c4043] rounded text-sm transition-all focus:outline-none focus:border-[#4285f4]"
              >
                Nexus Search
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="px-4 py-2 bg-[#f8f9fa] border border-[#f8f9fa] hover:border-[#dadce0] hover:shadow-sm text-[#3c4043] rounded text-sm transition-all focus:outline-none focus:border-[#4285f4]"
              >
                I'm Feeling Lucky
              </button>
            </div>
          </form>
          
          <div className="mt-8 text-[#4d5156] text-sm">
            Nexus offered in: <a href="#" className="text-[#1a0dab] hover:underline">English</a>
          </div>
        </motion.div>
      </main>
      
      <footer className="bg-[#f2f2f2] text-[#70757a] text-sm">
        <div className="px-8 py-3 border-b border-[#dadce0]">
          India
        </div>
        <div className="px-8 py-3 flex flex-wrap justify-between">
          <div className="flex gap-6">
            <a href="#" className="hover:underline">About</a>
            <a href="#" className="hover:underline">Advertising</a>
            <a href="#" className="hover:underline">Business</a>
            <a href="#" className="hover:underline">How Search works</a>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:underline">Privacy</a>
            <a href="#" className="hover:underline">Terms</a>
            <a href="#" className="hover:underline">Settings</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
