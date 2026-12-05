import { useCallback, useEffect, useState } from 'react';
import { Edit2, ExternalLink, Link2, Plus, Trash2 } from 'lucide-react';

import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { linksService } from '../../services/resourceService';
import { ProfessionalLinkItem } from '../../types';
import { extractApiError } from '../../utils/format';

export function ProfessionalLinksPage() {
  const { metadata } = useMetadata();
  const toast = useToast();

  const [items, setItems] = useState<ProfessionalLinkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProfessionalLinkItem | null>(null);
  const [platform, setPlatform] = useState('');
  const [url, setUrl] = useState('');
  const [displayLabel, setDisplayLabel] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProfessionalLinkItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await linksService.list({ page_size: 50 });
      setItems(res.results);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load links.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const selectedPlatformObj = (metadata?.approved_platforms || []).find(
    (p) => String(p.id) === platform,
  );

  const openCreate = () => {
    setEditing(null);
    setPlatform('');
    setUrl('');
    setDisplayLabel('');
    setModalOpen(true);
  };

  const openEdit = (item: ProfessionalLinkItem) => {
    setEditing(item);
    setPlatform(String(item.platform));
    setUrl(item.url);
    setDisplayLabel(item.display_label || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        platform: Number(platform),
        url: url.trim(),
        display_label: displayLabel.trim(),
      };
      if (editing) {
        await linksService.update(editing.id, payload);
        toast.success('Link updated successfully.');
      } else {
        await linksService.create(payload);
        toast.success('Professional link added.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save link.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await linksService.remove(deleteTarget.id);
      toast.success('Link removed.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Professional Links</h1>
          <p className="text-sm text-slate-600">
            Connect approved HTTPS profiles such as LinkedIn, GitHub, Behance, or your portfolio.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Link
        </button>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Link2 className="h-6 w-6" />}
          title="No professional links added yet"
          description="Add your GitHub, LinkedIn, Behance, or approved portfolio URL to display on your public profile."
          actionLabel="Add Professional Link"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.id} className="card-surface flex items-center justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  {item.display_label || item.platform_name}
                </p>
                <p className="text-xs text-slate-500">{item.platform_name}</p>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-xs font-medium text-brand-600 hover:underline"
                >
                  <span className="truncate">{item.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="btn-secondary px-2.5 py-1.5 text-xs"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Professional Link' : 'Add Professional Link'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Platform *</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              required
              className="input-field mt-1"
            >
              <option value="">Select Approved Platform</option>
              {(metadata?.approved_platforms || []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {selectedPlatformObj && (
              <p className="mt-1 text-xs text-slate-500">
                Allowed domain(s): {selectedPlatformObj.allowed_domains.join(', ')} (HTTPS required)
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Profile URL (HTTPS) *</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://github.com/username"
              required
              className="input-field mt-1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">
              Display Label <span className="text-xs text-slate-400">(optional)</span>
            </label>
            <input
              type="text"
              maxLength={80}
              value={displayLabel}
              onChange={(e) => setDisplayLabel(e.target.value)}
              placeholder="e.g., My GitHub Portfolio"
              className="input-field mt-1"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Link'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Remove link "${deleteTarget?.url}"?`}
      />
    </div>
  );
}
