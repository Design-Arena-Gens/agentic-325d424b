import { useMemo } from 'react';
import { clsx } from 'clsx';
import { usePuppetStore } from '../store/puppetStore';

const transformModeLabels: Record<
  'translate' | 'rotate' | 'scale',
  string
> = {
  translate: 'Translate',
  rotate: 'Rotate',
  scale: 'Scale',
};

const PuppetTransformPanel = () => {
  const puppetTransform = usePuppetStore((state) => state.puppetTransform);
  const setPuppetTransform = usePuppetStore((state) => state.setPuppetTransform);
  const setPuppetControlMode = usePuppetStore(
    (state) => state.setPuppetControlMode,
  );
  const puppetMode = usePuppetStore((state) => state.puppetControlMode);
  const resetAllBones = usePuppetStore((state) => state.resetAllBones);

  const positionInputs = useMemo(
    () =>
      (['x', 'y', 'z'] as const).map((axis, index) => ({
        label: `Position ${axis.toUpperCase()}`,
        value: puppetTransform.position[index],
        onChange: (value: number) => {
          const next = [...puppetTransform.position] as [number, number, number];
          next[index] = value;
          setPuppetTransform({ position: next });
        },
        min: axis === 'y' ? -1 : -5,
        max: axis === 'y' ? 5 : 5,
      })),
    [puppetTransform.position, setPuppetTransform],
  );

  const rotationInputs = useMemo(
    () =>
      (['x', 'y', 'z'] as const).map((axis, index) => ({
        label: `Rotation ${axis.toUpperCase()}`,
        value: puppetTransform.rotation[index],
        onChange: (value: number) => {
          const next = [...puppetTransform.rotation] as [number, number, number];
          next[index] = value;
          setPuppetTransform({ rotation: next });
        },
      })),
    [puppetTransform.rotation, setPuppetTransform],
  );

  const handleScaleChange = (value: number) => {
    const clamped = Math.min(Math.max(value, 0.25), 3);
    setPuppetTransform({ scale: clamped });
  };

  const handleResetStage = () => {
    setPuppetTransform({
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 1,
    });
    resetAllBones();
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/80 p-4">
      <header className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-200">
          Puppet Transform
        </h3>
        <p className="text-xs text-slate-400">
          Move, rotate, and scale the complete rig using gizmos or numeric
          controls.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        {positionInputs.map((input) => (
          <label key={input.label} className="space-y-1">
            <span className="block text-[11px] uppercase tracking-wide text-slate-500">
              {input.label}
            </span>
            <input
              type="number"
              value={input.value.toFixed(2)}
              min={input.min}
              max={input.max}
              step={0.1}
              onChange={(event) => input.onChange(Number(event.target.value))}
              className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
            />
          </label>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {rotationInputs.map((input) => (
          <label key={input.label} className="space-y-1">
            <span className="block text-[11px] uppercase tracking-wide text-slate-500">
              {input.label}
            </span>
            <input
              type="number"
              value={input.value.toFixed(1)}
              min={-180}
              max={180}
              step={1}
              onChange={(event) => input.onChange(Number(event.target.value))}
              className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
            />
          </label>
        ))}
      </div>

      <label className="block space-y-1">
        <span className="block text-[11px] uppercase tracking-wide text-slate-500">
          Uniform Scale
        </span>
        <input
          type="range"
          min={0.25}
          max={2}
          step={0.01}
          value={puppetTransform.scale}
          onChange={(event) => handleScaleChange(Number(event.target.value))}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-accent-primary"
        />
      </label>

      <div className="space-y-3">
        <p className="text-[11px] uppercase tracking-wide text-slate-500">
          Transform Gizmo Mode
        </p>
        <div className="flex gap-2">
          {(Object.keys(transformModeLabels) as Array<'translate' | 'rotate' | 'scale'>).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setPuppetControlMode(mode)}
              className={clsx(
                'flex-1 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors',
                puppetMode === mode
                  ? 'border-accent-primary bg-accent-primary/20 text-accent-secondary'
                  : 'border-slate-700/70 text-slate-300 hover:border-accent-primary/80 hover:text-accent-primary',
              )}
            >
              {transformModeLabels[mode]}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={handleResetStage}
        className="w-full rounded-md border border-slate-700/70 bg-slate-800/80 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:border-accent-primary hover:bg-slate-800 hover:text-accent-secondary"
      >
        Reset Puppet Pose &amp; Transform
      </button>
    </div>
  );
};

export default PuppetTransformPanel;
