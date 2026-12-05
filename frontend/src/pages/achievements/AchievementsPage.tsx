import { useCallback, useEffect, useState } from 'react';
import { Award, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { Badge } from '../../components/common/Badge';
import { CharacterCounter } from '../../components/common/CharacterCounter';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { achievementsService } from '../../services/resourceService';
import { AchievementItem } from '../../types';
import { extractApiError, formatDate } from '../../utils/format';

export function AchievementsPage() {
  const { metadata } = useMetadata();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState<AchievementItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [ordering, setOrdering] = useState('-date');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AchievementItem | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [issuingOrg, setIssuingOrg] = useState('');
  const [dateVal, setDateVal] = useState('');
  const [result, setResult] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AchievementItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await achievementsService.list({
        page,
        search,
        category: categoryFilter,
        ordering,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load achievements.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, ordering, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setCategory('');
    setIssuingOrg('');
    setDateVal('');
    setResult('');
    setDescription('');
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const openEdit = (item: AchievementItem) => {
    setEditing(item);
    setTitle(item.title);
    setCategory(String(item.category));
    setIssuingOrg(item.issuing_organization);
    setDateVal(item.date);
    setResult(item.result || '');
    setDescription(item.description || '');
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('category', category);
      fd.append('issuing_organization', issuingOrg);
      fd.append('date', dateVal);
      fd.append('result', result);
      fd.append('description', description);
      if (imageFile) fd.append('supporting_image', imageFile);
      else if (removeImage) fd.append('remove_image', 'true');

      if (editing) {
        await achievementsService.update(editing.id, fd);
        toast.success('Achievement updated.');
      } else {
        await achievementsService.create(fd);
        toast.success('Achievement added.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save achievement.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await achievementsService.remove(deleteTarget.id);
      toast.success('Achievement deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Competitions, Awards &amp; Achievements</h1>
          <p className="text-sm text-slate-600">
            Highlight hackathons, academic distinctions, and competition results.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Achievement
        </button>
      </div>

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search achievements..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setPage(1);
            setCategoryFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Categories</option>
          {(metadata?.achievement_categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select value={ordering} onChange={(e) => setOrdering(e.target.value)} className="input-field">
          <option value="-date">Newest First</option>
          <option value="date">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Award className="h-6 w-6" />}
          title="No achievements added yet"
          description="Record competition placements, hackathon awards, and academic honors."
          actionLabel="Add Achievement"
          onAction={openCreate}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((ach) => (
              <div key={ach.id} className="card-surface flex flex-col overflow-hidden">
                {ach.supporting_image && (
                  <img
                    src={ach.supporting_image}
                    alt={ach.title}
                    className="h-36 w-full border-b border-slate-100 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{ach.title}</h3>
                      <p className="text-sm font-medium text-brand-700">
                        {ach.issuing_organization}
                      </p>
                    </div>
                    {ach.result && <Badge variant="warning">{ach.result}</Badge>}
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    {ach.category_name} • {formatDate(ach.date)}
                  </p>

                  {ach.description && (
                    <p className="mt-2.5 text-sm text-slate-600">{ach.description}</p>
                  )}

                  <div className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(ach)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(ach)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Achievement' : 'Add Achievement'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Achievement Title *
              </label>
              <input
                type="text"
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="input-field mt-1"
              >
                <option value="">Select Category</option>
                {(metadata?.achievement_categories || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Issuing Organization *
              </label>
              <input
                type="text"
                maxLength={150}
                value={issuingOrg}
                onChange={(e) => setIssuingOrg(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Date *</label>
              <input
                type="date"
                value={dateVal}
                onChange={(e) => setDateVal(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Result / Recognition
              </label>
              <input
                type="text"
                maxLength={100}
                value={result}
                onChange={(e) => setResult(e.target.value)}
                placeholder="First Place, Finalist, Winner..."
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">Description</label>
              <CharacterCounter current={description.length} max={2000} />
            </div>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="input-field mt-1"
            />
          </div>

          <ImageUploadField
            label="Supporting Image"
            currentImageUrl={editing?.supporting_image}
            selectedFile={imageFile}
            removeExisting={removeImage}
            onFileSelect={setImageFile}
            onRemoveToggle={setRemoveImage}
          />

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Achievement'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Delete achievement "${deleteTarget?.title}" permanently?`}
      />
    </div>
  );
}
