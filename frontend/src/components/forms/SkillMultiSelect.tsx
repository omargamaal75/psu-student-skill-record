import { useState } from 'react';
import { Check, Search } from 'lucide-react';

import { ApprovedSkill } from '../../types';

interface SkillMultiSelectProps {
  label: string;
  skills: ApprovedSkill[];
  selectedIds: number[];
  onChange: (ids: number[]) => void;
}

export function SkillMultiSelect({
  label,
  skills,
  selectedIds,
  onChange,
}: SkillMultiSelectProps) {
  const [query, setQuery] = useState('');

  const filtered = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.category_name.toLowerCase().includes(query.toLowerCase()),
  );

  const toggle = (id: number) => {
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
    } else {
      onChange([...selectedIds, id]);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-slate-700">{label}</label>
        <span className="text-xs text-slate-500">{selectedIds.length} selected</span>
      </div>

      <div className="relative mt-1.5">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter approved skills..."
          className="input-field py-2 pl-9 text-xs"
        />
      </div>

      <div className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2.5">
        {filtered.length === 0 ? (
          <p className="text-xs text-slate-400">No matching approved skills found.</p>
        ) : (
          filtered.map((skill) => {
            const active = selectedIds.includes(skill.id);
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => toggle(skill.id)}
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300'
                }`}
              >
                {active && <Check className="h-3 w-3" />}
                {skill.name}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
