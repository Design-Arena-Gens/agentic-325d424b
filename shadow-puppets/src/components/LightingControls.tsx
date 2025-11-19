import { useMemo } from 'react';
import { Sun, Spotlight, Lightbulb } from 'lucide-react';
import { useLightingStore } from '../store/lightingStore';

const Slider = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) => (
  <label className="space-y-1.5">
    <span className="block text-[11px] uppercase tracking-wide text-slate-500">
      {label}
    </span>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-accent-primary"
    />
  </label>
);

const LightingControls = () => {
  const ambientIntensity = useLightingStore((state) => state.ambientIntensity);
  const ambientColor = useLightingStore((state) => state.ambientColor);
  const setAmbientIntensity = useLightingStore((state) => state.setAmbientIntensity);
  const setAmbientColor = useLightingStore((state) => state.setAmbientColor);
  const directional = useLightingStore((state) => state.directional);
  const setDirectional = useLightingStore((state) => state.setDirectional);
  const fill = useLightingStore((state) => state.fill);
  const setFill = useLightingStore((state) => state.setFill);
  const spotlight = useLightingStore((state) => state.spotlight);
  const setSpotlight = useLightingStore((state) => state.setSpotlight);

  const directionalPositionInputs = useMemo(
    () =>
      (['x', 'y', 'z'] as const).map((axis, index) => ({
        axis,
        value: directional.position[index],
        onChange: (value: number) => {
          const next = [...directional.position] as [number, number, number];
          next[index] = value;
          setDirectional({ position: next });
        },
      })),
    [directional.position, setDirectional],
  );

  const fillPositionInputs = useMemo(
    () =>
      (['x', 'y', 'z'] as const).map((axis, index) => ({
        axis,
        value: fill.position[index],
        onChange: (value: number) => {
          const next = [...fill.position] as [number, number, number];
          next[index] = value;
          setFill({ position: next });
        },
      })),
    [fill.position, setFill],
  );

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/70 bg-slate-900/80 p-4">
      <header className="flex items-center gap-3">
        <Lightbulb className="h-4 w-4 text-accent-secondary" />
        <div>
          <h3 className="text-sm font-semibold text-slate-200">
            Stage Lighting
          </h3>
          <p className="text-xs text-slate-400">
            Balance primary, fill, and spotlight sources to shape the puppet&apos;s silhouette.
          </p>
        </div>
      </header>

      <div className="space-y-3 rounded-lg border border-slate-700/80 bg-slate-900/70 p-3">
        <div className="flex items-center gap-2">
          <Sun className="h-4 w-4 text-amber-300" />
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Key Light
          </p>
        </div>
        <Slider
          label="Intensity"
          value={directional.intensity}
          min={0}
          max={6}
          step={0.1}
          onChange={(value) => setDirectional({ intensity: value })}
        />
        <div className="grid grid-cols-3 gap-2">
          {directionalPositionInputs.map((input) => (
            <label key={input.axis} className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wide text-slate-500">
                Position {input.axis.toUpperCase()}
              </span>
              <input
                type="number"
                value={input.value.toFixed(1)}
                step={0.1}
                onChange={(event) => input.onChange(Number(event.target.value))}
                className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
              />
            </label>
          ))}
        </div>
        <label className="space-y-1">
          <span className="block text-[10px] uppercase tracking-wide text-slate-500">
            Color
          </span>
          <input
            type="color"
            value={directional.color}
            onChange={(event) => setDirectional({ color: event.target.value })}
            className="h-8 w-full cursor-pointer rounded-md border border-slate-700 bg-slate-800"
          />
        </label>
      </div>

      <div className="space-y-3 rounded-lg border border-slate-700/80 bg-slate-900/70 p-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <Sun className="h-4 w-4 text-sky-300" />
          Fill Light
        </p>
        <Slider
          label="Intensity"
          value={fill.intensity}
          min={0}
          max={3}
          step={0.05}
          onChange={(value) => setFill({ intensity: value })}
        />
        <div className="grid grid-cols-3 gap-2">
          {fillPositionInputs.map((input) => (
            <label key={input.axis} className="space-y-1">
              <span className="block text-[10px] uppercase tracking-wide text-slate-500">
                Position {input.axis.toUpperCase()}
              </span>
              <input
                type="number"
                value={input.value.toFixed(1)}
                step={0.1}
                onChange={(event) => input.onChange(Number(event.target.value))}
                className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
              />
            </label>
          ))}
        </div>
        <label className="space-y-1">
          <span className="block text-[10px] uppercase tracking-wide text-slate-500">
            Color
          </span>
          <input
            type="color"
            value={fill.color}
            onChange={(event) => setFill({ color: event.target.value })}
            className="h-8 w-full cursor-pointer rounded-md border border-slate-700 bg-slate-800"
          />
        </label>
      </div>

      <div className="space-y-3 rounded-lg border border-slate-700/80 bg-slate-900/70 p-3">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <Spotlight className="h-4 w-4 text-rose-300" />
          Spotlight
        </p>
        <Slider
          label="Intensity"
          value={spotlight.intensity}
          min={0}
          max={8}
          step={0.1}
          onChange={(value) => setSpotlight({ intensity: value })}
        />
        <Slider
          label="Angle"
          value={spotlight.angle}
          min={0.1}
          max={1.2}
          step={0.01}
          onChange={(value) => setSpotlight({ angle: value })}
        />
        <Slider
          label="Penumbra"
          value={spotlight.penumbra}
          min={0}
          max={1}
          step={0.01}
          onChange={(value) => setSpotlight({ penumbra: value })}
        />
        <label className="space-y-1">
          <span className="block text-[10px] uppercase tracking-wide text-slate-500">
            Color
          </span>
          <input
            type="color"
            value={spotlight.color}
            onChange={(event) => setSpotlight({ color: event.target.value })}
            className="h-8 w-full cursor-pointer rounded-md border border-slate-700 bg-slate-800"
          />
        </label>
        <div className="space-y-1">
          <span className="block text-[10px] uppercase tracking-wide text-slate-500">
            Height
          </span>
          <input
            type="number"
            value={spotlight.position[1].toFixed(1)}
            step={0.1}
            onChange={(event) => {
              const next = [...spotlight.position] as [number, number, number];
              next[1] = Number(event.target.value);
              setSpotlight({ position: next });
            }}
            className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-xs text-slate-100 focus:border-accent-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-slate-700/70 bg-slate-900/70 p-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          Ambient Fill
        </p>
        <Slider
          label="Ambient Intensity"
          value={ambientIntensity}
          min={0}
          max={1}
          step={0.01}
          onChange={setAmbientIntensity}
        />
        <label className="space-y-1">
          <span className="block text-[10px] uppercase tracking-wide text-slate-500">
            Ambient Color
          </span>
          <input
            type="color"
            value={ambientColor}
            onChange={(event) => setAmbientColor(event.target.value)}
            className="h-8 w-full cursor-pointer rounded-md border border-slate-700 bg-slate-800"
          />
        </label>
      </div>
    </div>
  );
};

export default LightingControls;
