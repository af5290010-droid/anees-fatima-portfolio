/**
 * Admin Education tab: create, edit, and delete education entries (GPA hidden unless filled).
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import type { EducationItem } from '../../types/portfolio';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

export function EducationTab({
  education,
  onUpsert,
  onDelete,
}: {
  education: EducationItem[];
  onUpsert: (item: EducationItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { showToast } = useToast();
  const [editing, setEditing] = useState<EducationItem | null>(null);

  const startNew = () => {
    setEditing({
      id: `edu-${Date.now()}`,
      degree: '',
      institution: '',
      period: '',
      startYear: 2024,
      endYear: 2028,
      focus: '',
      grade: '',
      marks: '',
      board: '',
      coreSubjects: '',
      highlights: '',
      gpa: '',
      order: education.length + 1,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.degree.trim()) return;
    try {
      await onUpsert({ ...editing, degree: editing.degree.trim() });
      setEditing(null);
      showToast('Education entry saved', 'success');
    } catch {
      showToast('Failed to save education entry', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-white">Education ({education.length})</h3>
          <p className="text-xs text-slate-400">
            Leave GPA/CGPA blank to keep it hidden on the public timeline.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={startNew}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Education</span>
        </Button>
      </div>

      {editing && (
        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Degree / Program</label>
                <input
                  type="text"
                  required
                  value={editing.degree}
                  onChange={(e) => setEditing({ ...editing, degree: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Institution</label>
                <input
                  type="text"
                  required
                  value={editing.institution}
                  onChange={(e) => setEditing({ ...editing, institution: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-300">Period</label>
                <input
                  type="text"
                  placeholder="2024 - 2028"
                  value={editing.period}
                  onChange={(e) => setEditing({ ...editing, period: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Grade</label>
                <input
                  type="text"
                  value={editing.grade}
                  onChange={(e) => setEditing({ ...editing, grade: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">GPA / CGPA (optional)</label>
                <input
                  type="text"
                  value={editing.gpa}
                  onChange={(e) => setEditing({ ...editing, gpa: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-slate-300">Marks</label>
                <input
                  type="text"
                  value={editing.marks}
                  onChange={(e) => setEditing({ ...editing, marks: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300">Core Subjects</label>
                <input
                  type="text"
                  value={editing.coreSubjects}
                  onChange={(e) => setEditing({ ...editing, coreSubjects: e.target.value })}
                  className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300">Focus / Notes</label>
              <input
                type="text"
                value={editing.focus}
                onChange={(e) => setEditing({ ...editing, focus: e.target.value })}
                className="mt-1.5 min-h-[42px] w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-white"
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm">Save Entry</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {education.map((edu) => (
          <Card key={edu.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <h4 className="text-base font-semibold text-white">{edu.degree}</h4>
              <p className="mt-1 text-xs text-slate-400">{edu.institution} · {edu.period}</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing({ ...edu })}>Edit</Button>
              <Button
                variant="danger"
                size="sm"
                aria-label={`Delete ${edu.degree}`}
                onClick={async () => {
                  await onDelete(edu.id);
                  showToast('Education entry deleted', 'info');
                }}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
