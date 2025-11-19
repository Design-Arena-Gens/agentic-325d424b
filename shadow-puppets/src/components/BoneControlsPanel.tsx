import type { ChangeEvent } from 'react';
import { motion } from 'framer-motion';
import { usePuppetStore, type PuppetMode } from '../store/puppetStore';

const RotationSlider = ({
  axis,
  value,
  onChange,
}: {
  axis: 'x' | 'y' | 'z';
  value: number;
  onChange: (axis: 'x' | 'y' | 'z', value: number) => void;
}) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(axis, Number.parseFloat(event.target.value));
  };
  return (
    <div className="flex items-center gap-3">
      <span className="w-6 text-xs font-semibold uppercase text-slate-400">
        {axis}
      </span>
      <input
        type="range"
        min={-180}
        max={180}
        step={1}
        value={value}
        onChange={handleChange}
        className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-slate-700 accent-accent-primary"
      />
      <input
        type="number"
        value={Number.isFinite(value) ? value.toFixed(0) : 0}
        onChange={(event) => onChange(axis, Number(event.target.value))}
        className="w-16 rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
      />
      <span className="text-xs text-slate-500">&deg;</span>
    </div>
  );
};

const ModeToggle = () => {
  const mode = usePuppetStore((state) => state.mode);
  const setMode = usePuppetStore((state) => state.setMode);
  const options: PuppetMode[] = ['FK', 'IK'];

  return (
    <div className="flex gap-2 rounded-lg bg-slate-900/70 p-1">
      {options.map((option) => {
        const active = option === mode;
        return (
          <button
            key={option}
            type="button"
            onClick={() => setMode(option)}
            aria-pressed={active}
            data-mode={option}
            className={`relative flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-all ${
              active
                ? 'text-slate-950'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {active && (
              <motion.span
                layoutId="mode-pill"
                className="absolute inset-0 rounded-md bg-accent-primary pointer-events-none"
                transition={{ type: 'spring', stiffness: 350, damping: 26 }}
              />
            )}
            <span className="relative z-10">{option === 'FK' ? 'Forward Kinematics' : 'Inverse Kinematics'}</span>
          </button>
        );
      })}
    </div>
  );
};

const BoneControlsPanel = () => {
  const selectedBone = usePuppetStore((state) => state.selectedBone);
  const rotation = usePuppetStore((state) =>
    selectedBone ? state.boneRotationDeg[selectedBone] : undefined,
  );
  const setBoneRotation = usePuppetStore((state) => state.setBoneRotation);
  const resetBone = usePuppetStore((state) => state.resetBone);
  const bones = usePuppetStore((state) => state.bones);

  const handleRotationChange = (axis: 'x' | 'y' | 'z', value: number) => {
    if (!selectedBone) return;
    setBoneRotation(selectedBone, axis, value);
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/80 p-4 shadow-inner shadow-slate-900/60">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-200">Kinematics</h3>
          <ModeToggle />
        </div>
        <p className="text-xs text-slate-400">
          Switch between direct bone posing with FK and chain-based posing with
          IK handles.
        </p>
      </div>

      {selectedBone ? (
        <div className="space-y-3">
          <header className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-slate-500">
              Active Joint
            </p>
            <h4 className="text-sm font-semibold text-accent-secondary">
              {bones[selectedBone]?.name ?? selectedBone}
            </h4>
          </header>
          <div className="space-y-2">
            {rotation?.map((value, index) => {
              const axis = (['x', 'y', 'z'] as const)[index];
              return (
                <RotationSlider
                  key={axis}
                  axis={axis}
                  value={value}
                  onChange={handleRotationChange}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => resetBone(selectedBone)}
              className="rounded-md border border-slate-700/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-accent-primary hover:text-accent-secondary"
            >
              Reset Joint Pose
            </button>
            <p className="text-[11px] text-slate-500">
              Rotate the active joint with gizmos or numeric controls.
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-slate-700/80 bg-slate-900/70 px-4 py-6 text-center text-sm text-slate-500">
          Select a bone from the hierarchy to begin posing.
        </div>
      )}
    </div>
  );
};

export default BoneControlsPanel;
