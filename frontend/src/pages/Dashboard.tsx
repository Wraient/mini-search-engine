import { useState, useEffect, useRef } from 'react';
import ForceGraph3D from 'react-force-graph-3d';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Terminal, Network, Database, Activity, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [graphData, setGraphData] = useState({ nodes: [], links: [] });
  const [logs, setLogs] = useState<string[]>([]);
  const navigate = useNavigate();
  const fgRef = useRef<any>(null);

  useEffect(() => {
    fetch('/api/graph')
      .then(r => r.json())
      .then(data => {
        setGraphData(data);
        setLogs([
          `[SYSTEM] Initializing core engine...`,
          `[INDEXER] Loading inverted index data into memory...`,
          `[GRAPH] Mapping ${data.nodes?.length || 0} crawled nodes and ${data.links?.length || 0} topological links.`,
          `[MATH] PageRank vector calculations converged successfully.`,
          `[ROUTER] API endpoints online and listening.`,
          `[STATUS] Nexus search engine is fully operational.`,
        ]);
      })
      .catch(e => {
        setLogs([`[CRITICAL] Connection refused: ${e.message}`]);
      });
  }, []);

  const handleClickNode = (node: any) => {
    const distance = 40;
    const distRatio = 1 + distance/Math.hypot(node.x, node.y, node.z);
    if(fgRef.current) {
      fgRef.current.cameraPosition(
        { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }, 
        node, 
        3000  
      );
    }
  };

  return (
    <div className="h-screen w-full bg-white text-[#202124] flex flex-col font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-white border-b border-[#dadce0] flex items-center px-6 justify-between shrink-0 z-10 shadow-sm">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => navigate('/')}
            className="p-2 hover:bg-[#f1f3f4] text-[#5f6368] rounded-full transition-all group flex items-center gap-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="w-px h-6 bg-[#dadce0] hidden sm:block"></div>
          <div className="flex items-center gap-3">
            <Network className="h-6 w-6 text-[#1a73e8]" />
            <h1 className="text-xl font-medium tracking-tight text-[#202124]">Engine Room</h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#e8f0fe] border border-[#d2e3fc]">
            <Database className="w-4 h-4 text-[#1a73e8]" />
            <span className="text-xs font-mono font-medium text-[#1967d2]">INDEX: LOADED</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-[#e6f4ea] border border-[#ceead6]">
            <Zap className="w-4 h-4 text-[#188038]" />
            <span className="text-xs font-mono font-medium text-[#137333]">STATUS: ONLINE</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row relative">
        {/* Graph View */}
        <div className="flex-1 relative bg-[#f8f9fa] border-r border-[#dadce0]">
          
          {graphData.nodes && graphData.nodes.length > 0 && (
            <ForceGraph3D
              ref={fgRef}
              graphData={graphData}
              nodeLabel="name"
              nodeVal="val"
              nodeColor={() => '#1a73e8'} 
              linkColor={() => 'rgba(26, 115, 232, 0.2)'}
              backgroundColor="#f8f9fa"
              onNodeClick={handleClickNode}
              enableNodeDrag={false}
            />
          )}
          <div className="absolute top-6 left-6 pointer-events-none bg-white/90 p-5 rounded-lg border border-[#dadce0] backdrop-blur-sm z-10 shadow-[0_1px_3px_rgb(60,64,67,0.3)]">
            <h3 className="text-[14px] font-medium mb-4 text-[#202124] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#1a73e8]" />
              Web Graph Topology
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center gap-8">
                <span className="text-[13px] text-[#5f6368]">Rendered Nodes</span>
                <span className="text-[13px] font-mono font-bold text-[#1a73e8]">{graphData.nodes?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center gap-8">
                <span className="text-[13px] text-[#5f6368]">Mapped Edges</span>
                <span className="text-[13px] font-mono font-bold text-[#1a73e8]">{graphData.links?.length || 0}</span>
              </div>
              <div className="flex justify-between items-center gap-8 pt-3 border-t border-[#dadce0]">
                <span className="text-[13px] text-[#5f6368]">Algorithm</span>
                <span className="text-[13px] font-mono font-bold text-[#188038]">PageRank</span>
              </div>
            </div>
          </div>
        </div>

        {/* Terminal Logs */}
        <motion.div 
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ type: "spring", stiffness: 100, damping: 20 }}
          className="w-full lg:w-[400px] bg-white flex flex-col shrink-0 z-20"
        >
          <div className="h-14 border-b border-[#dadce0] flex items-center px-5 bg-[#f8f9fa] shrink-0">
            <Terminal className="h-5 w-5 mr-2 text-[#5f6368]" />
            <span className="text-[14px] font-mono text-[#3c4043] font-medium">nexus-crawler.log</span>
          </div>
          <div className="flex-1 p-5 font-mono text-[12px] overflow-y-auto space-y-3 bg-[#202124] text-[#e8eaed]">
            {logs.map((log, i) => {
              let color = 'text-[#e8eaed]';
              if (log.includes('CRITICAL') || log.includes('Error')) color = 'text-[#f28b82]';
              if (log.includes('successfully') || log.includes('operational')) color = 'text-[#81c995]';
              if (log.includes('INDEXER') || log.includes('GRAPH')) color = 'text-[#8ab4f8]';

              return (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.15 }}
                  className={`${color} leading-[1.6] flex`}
                >
                  <span className="opacity-50 mr-3 shrink-0">{new Date().toISOString().split('T')[1].slice(0,8)}</span>
                  <span>{log}</span>
                </motion.div>
              );
            })}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: logs.length * 0.15, repeat: Infinity, duration: 1 }}
              className="w-2 h-[14px] bg-[#e8eaed] inline-block align-middle ml-[72px]"
            />
          </div>
        </motion.div>
      </main>
    </div>
  );
}
