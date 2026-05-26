import { useState, useCallback } from 'react';
import './index.css';
import Sidebar from './components/Sidebar';
import PlanTab from './components/PlanTab';
import EvidenceTab from './components/EvidenceTab';
import PreviewTab from './components/PreviewTab';
import ImagesTab from './components/ImagesTab';
import LogsTab from './components/LogsTab';
import { generateBlog } from './api';

const TABS = [
  { id: 'plan', label: '🧩 Plan' },
  { id: 'evidence', label: '🔎 Evidence' },
  { id: 'preview', label: '📝 Preview' },
  { id: 'images', label: '🖼️ Images' },
  { id: 'logs', label: '🧾 Logs' },
];

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function App() {
  const [topic, setTopic] = useState('');
  const [asOf, setAsOf] = useState(todayISO());
  const [activeTab, setActiveTab] = useState('plan');
  const [isRunning, setIsRunning] = useState(false);

  // Result state
  const [plan, setPlan] = useState(null);
  const [evidence, setEvidence] = useState([]);
  const [finalMd, setFinalMd] = useState('');
  const [imageSpecs, setImageSpecs] = useState([]);
  const [logs, setLogs] = useState([]);

  // Status
  const [status, setStatus] = useState('idle'); // idle | running | done | error
  const [currentNode, setCurrentNode] = useState('');
  const [progressSummary, setProgressSummary] = useState({});

  const addLog = useCallback((msg) => {
    setLogs(prev => [...prev, msg]);
  }, []);

  const extractProgress = (data) => {
    const state = {};
    // Flatten the update data
    const flat = data && typeof data === 'object' && !Array.isArray(data)
      ? Object.values(data).reduce((acc, v) => {
          if (v && typeof v === 'object' && !Array.isArray(v)) return { ...acc, ...v };
          return acc;
        }, {})
      : data;

    if (flat?.mode) state.mode = flat.mode;
    if (flat?.needs_research !== undefined) state.needs_research = flat.needs_research;
    if (flat?.queries) state.queries = flat.queries.length;
    if (flat?.evidence) state.evidence = flat.evidence.length;
    if (flat?.plan?.tasks) state.tasks = flat.plan.tasks.length;
    if (flat?.sections) state.sections = flat.sections.length;
    if (flat?.image_specs) state.images = flat.image_specs.length;

    return state;
  };

  const handleGenerate = useCallback(() => {
    if (!topic.trim() || isRunning) return;

    setIsRunning(true);
    setStatus('running');
    setCurrentNode('');
    setLogs([]);
    setPlan(null);
    setEvidence([]);
    setFinalMd('');
    setImageSpecs([]);
    setProgressSummary({});

    addLog(`[start] Generating blog for: "${topic.trim()}" (as-of: ${asOf})`);

    generateBlog(topic.trim(), asOf, {
      onNode(node) {
        setCurrentNode(node);
        addLog(`[node] ➡️ ${node}`);
      },
      onProgress(data) {
        const progress = extractProgress(data);
        setProgressSummary(prev => ({ ...prev, ...progress }));
        addLog(`[progress] ${JSON.stringify(data).slice(0, 300)}`);
      },
      onComplete(data) {
        setPlan(data.plan || null);
        setEvidence(data.evidence || []);
        setFinalMd(data.final || '');
        setImageSpecs(data.image_specs || []);
        setIsRunning(false);
        setStatus('done');
        setCurrentNode('');
        addLog('[complete] ✅ Blog generation finished');
      },
      onError(message) {
        setIsRunning(false);
        setStatus('error');
        addLog(`[error] ❌ ${message}`);
      },
    });
  }, [topic, asOf, isRunning, addLog]);

  const handleLoadBlog = useCallback((data) => {
    setPlan(null);
    setEvidence([]);
    setFinalMd(data.content || '');
    setImageSpecs([]);
    setTopic(data.title || '');
    setActiveTab('preview');
    addLog(`[load] Loaded blog: ${data.filename}`);
  }, [addLog]);

  const statusLabel = status === 'running'
    ? `Running — ${currentNode || 'initializing…'}`
    : status === 'done'
    ? '✅ Complete'
    : status === 'error'
    ? '❌ Error'
    : 'Ready';

  return (
    <div className="app-layout">
      <Sidebar
        topic={topic}
        setTopic={setTopic}
        asOf={asOf}
        setAsOf={setAsOf}
        onGenerate={handleGenerate}
        isRunning={isRunning}
        onLoadBlog={handleLoadBlog}
      />

      <div className="main-content">
        {/* Status bar */}
        {status !== 'idle' && (
          <div className="status-bar" style={{ padding: '12px 24px 0' }}>
            <div className="card" style={{ padding: '12px 18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className={`status-dot ${status === 'running' ? 'running' : status === 'done' ? 'done' : status === 'error' ? 'error' : 'idle'}`} />
                <span className="status-node">{statusLabel}</span>
              </div>
              {status === 'running' && Object.keys(progressSummary).length > 0 && (
                <div className="progress-grid" style={{ marginTop: 10 }}>
                  {Object.entries(progressSummary).map(([key, val]) => (
                    <div className="progress-item" key={key}>
                      <div className="progress-item-value">{String(val)}</div>
                      <div className="progress-item-label">{key}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="tabs-bar">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="tab-content">
          {activeTab === 'plan' && <PlanTab plan={plan} />}
          {activeTab === 'evidence' && <EvidenceTab evidence={evidence} />}
          {activeTab === 'preview' && <PreviewTab finalMd={finalMd} plan={plan} />}
          {activeTab === 'images' && <ImagesTab imageSpecs={imageSpecs} />}
          {activeTab === 'logs' && <LogsTab logs={logs} />}
        </div>
      </div>
    </div>
  );
}
