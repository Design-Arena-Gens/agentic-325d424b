import StageCanvas from './components/StageCanvas';
import BoneHierarchy from './components/BoneHierarchy';
import BoneControlsPanel from './components/BoneControlsPanel';
import PuppetTransformPanel from './components/PuppetTransformPanel';
import LightingControls from './components/LightingControls';
import PoseControls from './components/PoseControls';

const App = () => (
  <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-slate-100">
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-8 lg:px-12">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent-secondary">
          Shadow Puppets Theater
        </p>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-slate-100 sm:text-4xl">
              Light &amp; Shadow Simulation
            </h1>
            <p className="text-sm text-slate-400 sm:text-base">
              A production-grade rigging lab for animators and educators to explore
              how light, bone posing, and inverse kinematics shape theatrical silhouettes.
            </p>
          </div>
          <div className="rounded-2xl border border-accent-primary/40 bg-accent-primary/10 px-4 py-3 text-xs text-accent-secondary shadow-inner shadow-accent-primary/30">
            <p className="font-semibold uppercase tracking-wide">Stack</p>
            <p>React • TypeScript • Three.js • Zustand • Tailwind CSS</p>
          </div>
        </div>
      </header>

      <main className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-3">
          <BoneHierarchy />
          <BoneControlsPanel />
        </aside>
        <section className="lg:col-span-6">
          <StageCanvas />
        </section>
        <aside className="space-y-4 lg:col-span-3">
          <PuppetTransformPanel />
          <LightingControls />
          <PoseControls />
        </aside>
      </main>
    </div>
  </div>
);

export default App;
