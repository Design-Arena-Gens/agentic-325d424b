import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Crosshair } from 'lucide-react';
import { clsx } from 'clsx';
import { usePuppetStore } from '../store/puppetStore';

interface BoneNode {
  id: string;
  name: string;
  children: BoneNode[];
}

const buildHierarchy = (nodes: Record<string, BoneNode>, bones: Record<string, { parent?: string }>) => {
  const roots: BoneNode[] = [];
  Object.values(nodes).forEach((node) => {
    const parentId = bones[node.id]?.parent;
    if (!parentId) {
      roots.push(node);
    } else {
      nodes[parentId]?.children.push(node);
    }
  });
  return roots;
};

const BoneTreeItem = ({
  node,
  depth,
  expandedSet,
  toggleExpanded,
  onSelect,
  selected,
}: {
  node: BoneNode;
  depth: number;
  expandedSet: Set<string>;
  toggleExpanded: (id: string) => void;
  onSelect: (id: string) => void;
  selected?: string;
}) => {
  const isExpanded = expandedSet.has(node.id);
  const hasChildren = node.children.length > 0;

  return (
    <>
      <button
        type="button"
        className={clsx(
          'group flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm transition-colors',
          selected === node.id
            ? 'bg-accent-primary/20 text-accent-secondary'
            : 'hover:bg-slate-700/60 hover:text-accent-secondary',
        )}
        style={{ paddingLeft: `${depth * 12 + 12}px` }}
        onClick={() => onSelect(node.id)}
      >
        {hasChildren ? (
          <span
            role="button"
            tabIndex={0}
            onClick={(event) => {
              event.stopPropagation();
              toggleExpanded(node.id);
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleExpanded(node.id);
              }
            }}
            className="flex h-5 w-5 items-center justify-center rounded-md bg-slate-700/80 text-slate-200 hover:bg-accent-primary/60 hover:text-slate-900"
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </span>
        ) : (
          <span className="h-5 w-5" />
        )}
        <span className="flex-1 truncate font-medium">{node.name}</span>
        {selected === node.id && (
          <Crosshair className="h-3.5 w-3.5 text-accent-primary" />
        )}
      </button>
      {hasChildren && isExpanded && (
        <div>
          {node.children.map((child) => (
            <BoneTreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              expandedSet={expandedSet}
              toggleExpanded={toggleExpanded}
              onSelect={onSelect}
              selected={selected}
            />
          ))}
        </div>
      )}
    </>
  );
};

const BoneHierarchy = () => {
  const bones = usePuppetStore((state) => state.bones);
  const selected = usePuppetStore((state) => state.selectedBone);
  const selectBone = usePuppetStore((state) => state.selectBone);

  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const tree = useMemo(() => {
    const nodes: Record<string, BoneNode> = {};
    Object.values(bones).forEach((bone) => {
      nodes[bone.uuid] = {
        id: bone.uuid,
        name: bone.name,
        children: [],
      };
    });
    return buildHierarchy(nodes, bones);
  }, [bones]);

  const handleToggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelect = (id: string) => {
    selectBone(id);
    setExpanded((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  return (
    <div className="flex h-full flex-col gap-3">
      <header>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
          Bone Hierarchy
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Select joints to pose the puppet with forward or inverse kinematics.
        </p>
      </header>
      <div className="relative flex-1 overflow-hidden rounded-lg border border-slate-700/60 bg-slate-900/70">
        <div className="h-full overflow-y-auto py-2">
          {tree.map((root) => (
            <BoneTreeItem
              key={root.id}
              node={root}
              depth={0}
              expandedSet={expanded}
              toggleExpanded={handleToggle}
              onSelect={handleSelect}
              selected={selected}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default BoneHierarchy;
