import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Search, Activity, Settings, Grid } from 'lucide-react';
import { motion } from 'framer-motion';

interface SearchResult {
  url: string;
  title: string;
  score: number;
  tfidf: number;
  pagerank: number;
  images?: {url: string, alt: string}[];
}

interface FacultyOverview {
  name: string;
  department: string;
  snippet: string;
  image: string | null;
  url: string;
  qualification?: string;
  experience?: string;
  email?: string;
  specialization?: string;
}

export default function Results() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const navigate = useNavigate();
  const [input, setInput] = useState(query);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [faculty, setFaculty] = useState<FacultyOverview | null>(null);
  const [loading, setLoading] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (!query) return;
    setInput(query);
    const fetchResults = async () => {
      setLoading(true);
      const start = performance.now();
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
        setFaculty(data.faculty_overview || null);
      } catch (e) {
        console.error(e);
      } finally {
        setTime(performance.now() - start);
        setLoading(false);
      }
    };
    fetchResults();
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      navigate(`/search?q=${encodeURIComponent(input)}`);
    }
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#202124]">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-[#ebebeb] p-4 sm:px-6 sm:py-5 flex items-center justify-between z-50">
        <div className="flex items-center gap-6 flex-1 max-w-[800px]">
          <Link to="/" className="text-3xl font-medium tracking-tighter select-none hidden sm:flex">
            <span className="text-[#4285f4]">N</span>
            <span className="text-[#ea4335]">e</span>
            <span className="text-[#fbbc04]">x</span>
            <span className="text-[#4285f4]">u</span>
            <span className="text-[#34a853]">s</span>
          </Link>
          <form onSubmit={handleSearch} className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full pl-5 pr-20 py-2.5 rounded-full border border-transparent bg-white shadow-[0_2px_5px_1px_rgb(64,60,67,0.16)] text-[16px] text-[#202124] focus:outline-none focus:shadow-[0_2px_8px_1px_rgb(64,60,67,0.24)] transition-shadow"
            />
            {input && (
              <button 
                type="button" 
                onClick={() => setInput('')}
                className="absolute inset-y-0 right-10 pr-2 flex items-center"
              >
                <svg className="w-5 h-5 text-[#70757a]" focusable="false" viewBox="0 0 24 24">
                  <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" fill="currentColor"></path>
                </svg>
              </button>
            )}
            <div className="absolute inset-y-0 right-2 pr-2 flex items-center border-l border-[#dfe1e5] pl-3">
               <button type="submit" className="text-[#4285f4]">
                 <Search className="h-5 w-5" />
               </button>
            </div>
          </form>
        </div>
        <div className="flex items-center gap-4 ml-4 hidden md:flex text-[#5f6368]">
          <button onClick={() => navigate('/dashboard')} title="Engine Room" className="hover:bg-[#f1f3f4] p-2 rounded-full transition-colors">
            <Activity className="h-6 w-6" />
          </button>
          <button className="hover:bg-[#f1f3f4] p-2 rounded-full transition-colors">
             <Settings className="h-5 w-5" />
          </button>
          <button className="hover:bg-[#f1f3f4] p-2 rounded-full transition-colors">
             <Grid className="h-5 w-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-[#1a73e8] text-white flex items-center justify-center font-medium ml-2">
            A
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-[#ebebeb] px-4 sm:px-[130px] flex gap-6 text-[#5f6368] text-sm">
        <div className="py-3 border-b-[3px] border-[#1a73e8] text-[#1a73e8] font-medium flex items-center gap-1.5">
          <Search className="w-4 h-4" /> All
        </div>
        <div className="py-3 flex items-center gap-1.5 cursor-pointer hover:text-[#202124]">
          <svg className="w-4 h-4" focusable="false" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14zm-5-7l-3 3.72L9 13l-3 4h12l-4-5.28z" fill="currentColor"></path></svg> Images
        </div>
        <div className="py-3 flex items-center gap-1.5 cursor-pointer hover:text-[#202124]">
           <svg className="w-4 h-4" focusable="false" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" fill="currentColor"></path></svg> Web
        </div>
      </div>

      {/* Results */}
      <main className="max-w-[700px] px-4 sm:ml-[130px] pt-2 pb-12">
        {loading ? (
          <div className="py-4">
             <div className="animate-pulse flex space-x-4">
              <div className="flex-1 space-y-4 py-1">
                <div className="h-4 bg-[#f1f3f4] rounded w-3/4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-[#f1f3f4] rounded"></div>
                  <div className="h-4 bg-[#f1f3f4] rounded w-5/6"></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
            <p className="text-[14px] text-[#70757a] mb-6">
              About {results.length} results ({(time / 1000).toFixed(2)} seconds) 
            </p>

            {/* Google Overview Style Card for Faculty */}
            {faculty && (
              <div className="mb-8 border border-[#dadce0] rounded-[8px] overflow-hidden flex flex-col sm:flex-row">
                <div className="p-4 sm:p-5 flex-1">
                  <div className="text-[22px] text-[#202124] mb-1 leading-tight">
                    {faculty.name}
                  </div>
                  {faculty.department && (
                    <div className="text-[14px] text-[#70757a] mb-3">
                      {faculty.department}
                    </div>
                  )}
                  <div className="text-[14px] text-[#4d5156] leading-[1.58] mb-3">
                    {faculty.snippet}
                  </div>
                  {(faculty.qualification || faculty.experience || faculty.email || faculty.specialization) && (
                    <div className="text-[14px] text-[#4d5156] leading-[1.58] mb-4 space-y-1">
                      {faculty.specialization && <div><span className="font-bold text-[#3c4043]">Specialization:</span> {faculty.specialization}</div>}
                      {faculty.qualification && <div><span className="font-bold text-[#3c4043]">Qualification:</span> {faculty.qualification}</div>}
                      {faculty.experience && <div><span className="font-bold text-[#3c4043]">Experience:</span> {faculty.experience}</div>}
                      {faculty.email && <div><span className="font-bold text-[#3c4043]">Email:</span> <a href={`mailto:${faculty.email}`} className="text-[#1a0dab] hover:underline break-all">{faculty.email}</a></div>}
                    </div>
                  )}
                  <div className="text-[14px]">
                    <span className="font-bold text-[#3c4043]">Source: </span>
                    <a href={faculty.url} className="text-[#1a0dab] hover:underline truncate inline-block align-bottom max-w-[200px]">
                      adypsoe.in
                    </a>
                  </div>
                </div>
                {faculty.image && (
                  <div className="w-full sm:w-[180px] h-[180px] sm:h-auto border-l border-[#dadce0] bg-[#f8f9fa] shrink-0">
                    <img 
                      src={faculty.image} 
                      alt={faculty.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="space-y-7">
              {results.length === 0 ? (
                <div className="py-4">
                  <p className="text-[16px] text-[#202124]">Your search - <b>{query}</b> - did not match any documents.</p>
                  <p className="text-[14px] text-[#202124] mt-4">Suggestions:</p>
                  <ul className="list-disc pl-8 mt-2 text-[14px] text-[#202124]">
                    <li>Make sure all words are spelled correctly.</li>
                    <li>Try different keywords.</li>
                    <li>Try more general keywords.</li>
                  </ul>
                </div>
              ) : (
                results.map((res) => {
                  // Clean up URL for display
                  let displayUrl = res.url.replace(/^https?:\/\//, '');
                  displayUrl = displayUrl.replace(/\/$/, '');
                  const urlParts = displayUrl.split('/');
                  const domain = urlParts[0];

                  return (
                    <div key={res.url} className="max-w-[600px]">
                      <div className="flex items-center gap-2 mb-[2px]">
                        <div className="w-7 h-7 rounded-full bg-[#f1f3f4] flex items-center justify-center overflow-hidden border border-[#dadce0] shrink-0">
                           <img src="https://adypsoe.in/assets/img/favicon.png" alt="ADYPSOE" className="w-4 h-4 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
                        </div>
                        <div className="flex flex-col text-[14px] leading-tight overflow-hidden">
                          <span className="text-[#202124] truncate">{domain}</span>
                          <span className="text-[#4d5156] truncate">{res.url}</span>
                        </div>
                      </div>
                      <a href={res.url} className="text-[20px] text-[#1a0dab] hover:underline mb-1 block leading-[1.3]">
                        {res.title || res.url}
                      </a>
                      
                      {res.images && res.images.length > 0 && (
                        <div className="flex gap-[2px] mt-2 mb-2 overflow-x-auto scrollbar-hide">
                          {res.images.slice(0, 4).map((img, idx) => (
                            <div key={idx} className="shrink-0 h-[100px] w-auto max-w-[150px] bg-[#f8f9fa] rounded overflow-hidden">
                              <img 
                                src={img.url} 
                                alt={img.alt || 'Associated image'} 
                                className="h-full w-full object-contain"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                      
                      <div className="text-[14px] text-[#4d5156] leading-[1.58] mt-1 line-clamp-2">
                        {/* Display some stats as snippet since we don't have snippets for regular pages yet */}
                        Match Score: <span className="font-bold">{res.score.toFixed(2)}</span> · TF-IDF: {res.tfidf.toFixed(4)} · PageRank: {res.pagerank.toFixed(5)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Pagination Mockup */}
            {results.length > 0 && (
               <div className="mt-10 flex justify-center pb-8 select-none">
                 <table className="border-collapse text-[#4285f4]">
                   <tbody>
                     <tr className="text-[16px] text-center">
                       <td className="w-10">
                         <span className="block text-[28px] font-bold">G</span>
                       </td>
                       {[...Array(10)].map((_, i) => (
                         <td key={i} className="w-6 relative group cursor-pointer">
                           {i === 0 ? (
                             <span className="block text-[28px] font-bold text-[#ea4335]">o</span>
                           ) : (
                             <span className="block text-[28px] font-bold text-[#fbbc04]">o</span>
                           )}
                           <span className={`text-[12px] block mt-1 hover:underline ${i === 0 ? 'text-[#202124]' : ''}`}>{i + 1}</span>
                         </td>
                       ))}
                       <td className="w-6">
                         <span className="block text-[28px] font-bold text-[#4285f4]">g</span>
                       </td>
                       <td className="w-6">
                         <span className="block text-[28px] font-bold text-[#34a853]">l</span>
                       </td>
                       <td className="w-6">
                         <span className="block text-[28px] font-bold text-[#ea4335]">e</span>
                       </td>
                       <td className="w-10 px-2 cursor-pointer group">
                          <span className="block text-[28px] font-bold text-[#4285f4] translate-y-1">›</span>
                          <span className="text-[12px] block mt-1 group-hover:underline">Next</span>
                       </td>
                     </tr>
                   </tbody>
                 </table>
               </div>
            )}
          </motion.div>
        )}
      </main>
    </div>
  );
}
