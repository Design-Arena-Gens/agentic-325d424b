import { useState } from 'react';
import { Camera, Download, UploadCloud, Copy, RotateCcw } from 'lucide-react';
import { usePuppetStore, type PoseSnapshot } from '../store/puppetStore';

const PoseControls = () => {
  const capturePose = usePuppetStore((state) => state.capturePose);
  const applyPose = usePuppetStore((state) => state.applyPose);
  const resetAllBones = usePuppetStore((state) => state.resetAllBones);
  const [poseJSON, setPoseJSON] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleCapture = () => {
    const snapshot = capturePose();
    const json = JSON.stringify(snapshot, null, 2);
    setPoseJSON(json);
    setFeedback('Pose captured.');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleCopy = async () => {
    if (!poseJSON) return;
    await navigator.clipboard.writeText(poseJSON);
    setFeedback('Pose copied to clipboard.');
    setTimeout(() => setFeedback(null), 2500);
  };

  const handleDownload = () => {
    if (!poseJSON) return;
    const blob = new Blob([poseJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'shadow-puppet-pose.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLoad = async (file: File) => {
    const text = await file.text();
    try {
      const data = JSON.parse(text) as PoseSnapshot;
      applyPose(data);
      setPoseJSON(JSON.stringify(data, null, 2));
      setFeedback('Pose loaded from file.');
      setTimeout(() => setFeedback(null), 2500);
    } catch (error) {
      setFeedback('Failed to parse pose JSON.');
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const [file] = Array.from(event.target.files ?? []);
    if (file) {
      void handleLoad(file);
    }
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/80 p-4">
      <header className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">Pose Library</h3>
        <p className="text-xs text-slate-400">
          Save puppet joint rotations to JSON and reload poses instantly.
        </p>
      </header>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleCapture}
          className="flex items-center justify-center gap-2 rounded-md border border-accent-primary/70 bg-accent-primary/20 px-3 py-2 text-xs font-semibold text-accent-secondary transition hover:bg-accent-primary/30"
        >
          <Camera className="h-3.5 w-3.5" />
          Capture Pose
        </button>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-slate-700/70 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-primary/70 hover:text-accent-secondary">
          <UploadCloud className="h-3.5 w-3.5" />
          Load Pose
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleFileInput}
          />
        </label>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center justify-center gap-2 rounded-md border border-slate-700/70 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-primary/70 hover:text-accent-secondary"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy JSON
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center justify-center gap-2 rounded-md border border-slate-700/70 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-primary/70 hover:text-accent-secondary"
        >
          <Download className="h-3.5 w-3.5" />
          Download JSON
        </button>
        <button
          type="button"
          onClick={resetAllBones}
          className="flex items-center justify-center gap-2 rounded-md border border-slate-700/70 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-primary/70 hover:text-accent-secondary"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Pose
        </button>
      </div>
      <textarea
        rows={10}
        value={poseJSON}
        onChange={(event) => setPoseJSON(event.target.value)}
        className="w-full resize-none rounded-md border border-slate-700 bg-slate-950/70 px-3 py-2 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
        placeholder="Captured pose JSON will appear here."
      />
      <button
        type="button"
        onClick={() => {
          if (!poseJSON) return;
          try {
            const parsed = JSON.parse(poseJSON) as PoseSnapshot;
            applyPose(parsed);
            setFeedback('Pose applied from editor.');
            setTimeout(() => setFeedback(null), 2500);
          } catch (error) {
            setFeedback('Pose JSON is invalid.');
            setTimeout(() => setFeedback(null), 2500);
          }
        }}
        className="w-full rounded-md border border-accent-primary/70 bg-accent-primary/20 px-3 py-2 text-xs font-semibold text-accent-secondary transition hover:bg-accent-primary/30"
      >
        Apply Pose From JSON
      </button>
      {feedback && (
        <p className="text-center text-xs font-semibold text-accent-primary">
          {feedback}
        </p>
      )}
    </div>
  );
};

export default PoseControls;
