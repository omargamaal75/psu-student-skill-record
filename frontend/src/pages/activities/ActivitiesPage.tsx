import { useCallback, useEffect, useState } from 'react';
import { Calendar, Edit2, Plus, Search, Trash2 } from 'lucide-react';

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
import { activitiesService } from '../../services/resourceService';
import { ActivityItem } from '../../types';
import { extractApiError, formatDate } from '../../utils/format';

export function ActivitiesPage() {
  const { metadata } = useMetadata();
  const toast = useToast();

  const [items, setItems] = useState<ActivityItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [ordering, setOrdering] = useState('-date');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ActivityItem | null>(null);
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [activityType, setActivityType] = useState('');
  const [dateVal, setDateVal] = useState('');
  const [location, setLocation] = useState('');
  const [participationRole, setParticipationRole] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ActivityItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await activitiesService.list({
        page,
        search,
        activity_type: typeFilter,
        ordering,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load activities.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, ordering, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setOrganizer('');
    setActivityType('');
    setDateVal('');
    setLocation('');
    setParticipationRole('');
    setDescription('');
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const openEdit = (item: ActivityItem) => {
    setEditing(item);
    setTitle(item.title);
    setOrganizer(item.organizer);
    setActivityType(String(item.activity_type));
    setDateVal(item.date);
    setLocation(item.location || '');
    setParticipationRole(item.participation_role || '');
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
      fd.append('organizer', organizer);
      fd.append('activity_type', activityType);
      fd.append('date', dateVal);
      fd.append('location', location);
      fd.append('participation_role', participationRole);
      fd.append('description', description);
      if (imageFile) fd.append('supporting_image', imageFile);
      else if (removeImage) fd.append('remove_image', 'true');

      if (editing) {
        await activitiesService.update(editing.id, fd);
        toast.success('Activity updated successfully.');
      } else {
        await activitiesService.create(fd);
        toast.success('Activity added successfully.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save activity.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await activitiesService.remove(deleteTarget.id);
      toast.success('Activity deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Workshops, Events &amp; Activities</h1>
          <p className="text-sm text-slate-600">
            Record seminars, student activities, workshops, and volunteering events.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Activity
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
            placeholder="Search title or organizer..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => {
            setPage(1);
            setTypeFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Activity Types</option>
          {(metadata?.activity_types || []).map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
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
          icon={<Calendar className="h-6 w-6" />}
          title="No workshops or activities yet"
          description="Keep track of workshops, conferences, and student club participation."
          actionLabel="Add Workshop or Activity"
          onAction={openCreate}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((act) => (
              <div key={act.id} className="card-surface flex flex-col overflow-hidden">
                {act.supporting_image && (
                  <img
                    src={act.supporting_image}
                    alt={act.title}
                    className="h-36 w-full border-b border-slate-100 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{act.title}</h3>
                      <p className="text-sm font-medium text-brand-700">{act.organizer}</p>
                    </div>
                    <Badge variant="default">{act.activity_type_name}</Badge>
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    {formatDate(act.date)}
                    {act.location ? ` • ${act.location}` : ''}
                    {act.participation_role ? ` • Role: ${act.participation_role}` : ''}
                  </p>

                  {act.description && (
                    <p className="mt-2.5 text-sm text-slate-600">{act.description}</p>
                  )}

                  <div className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => openEdit(act)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(act)}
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
        title={editing ? 'Edit Activity' : 'Add Workshop / Activity'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Activity Title *</label>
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
              <label className="block text-sm font-medium text-slate-700">Organizer *</label>
              <input
                type="text"
                maxLength={150}
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Activity Type *</label>
              <select
                value={activityType}
                onChange={(e) => setActivityType(e.target.value)}
                required
                className="input-field mt-1"
              >
                <option value="">Select Type</option>
                {(metadata?.activity_types || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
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
              <label className="block text-sm font-medium text-slate-700">Location</label>
              <input
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Participation Role</label>
            <input
              type="text"
              maxLength={100}
              value={participationRole}
              onChange={(e) => setParticipationRole(e.target.value)}
              placeholder="Participant, Speaker, Organizer, Volunteer..."
              className="input-field mt-1"
            />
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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Activity'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Delete "${deleteTarget?.title}" permanently?`}
      />
    </div>
  );
}
