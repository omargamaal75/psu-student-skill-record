import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Edit2, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { Badge } from '../../components/common/Badge';
import { CharacterCounter } from '../../components/common/CharacterCounter';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { ImageUploadField } from '../../components/common/ImageUploadField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { CardSkeleton } from '../../components/common/Skeleton';
import { SkillMultiSelect } from '../../components/forms/SkillMultiSelect';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { experiencesService, skillsService } from '../../services/resourceService';
import { ApprovedSkill, TrainingExperience } from '../../types';
import { calculateDurationLabel, extractApiError, formatMonthYear } from '../../utils/format';

export function ExperiencesPage() {
  const { metadata } = useMetadata();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState<TrainingExperience[]>([]);
  const [catalog, setCatalog] = useState<ApprovedSkill[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [ongoingFilter, setOngoingFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TrainingExperience | null>(null);
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [experienceType, setExperienceType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isOngoing, setIsOngoing] = useState(false);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [skillsGained, setSkillsGained] = useState<number[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<TrainingExperience | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await experiencesService.list({
        page,
        search,
        experience_type: typeFilter,
        is_ongoing: ongoingFilter,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load experiences.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, typeFilter, ongoingFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    skillsService.listApprovedSkills().then(setCatalog).catch(() => {});
  }, []);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreate();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreate = () => {
    setEditing(null);
    setOrganization('');
    setRole('');
    setExperienceType('');
    setStartDate('');
    setEndDate('');
    setIsOngoing(false);
    setLocation('');
    setDescription('');
    setSkillsGained([]);
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const openEdit = (item: TrainingExperience) => {
    setEditing(item);
    setOrganization(item.organization);
    setRole(item.role);
    setExperienceType(String(item.experience_type));
    setStartDate(item.start_date);
    setEndDate(item.end_date || '');
    setIsOngoing(item.is_ongoing);
    setLocation(item.location || '');
    setDescription(item.description || '');
    setSkillsGained(item.skills_gained || []);
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('organization', organization);
      fd.append('role', role);
      fd.append('experience_type', experienceType);
      fd.append('start_date', startDate);
      fd.append('is_ongoing', String(isOngoing));
      fd.append('end_date', isOngoing ? '' : endDate || '');
      fd.append('location', location);
      fd.append('description', description);
      skillsGained.forEach((id) => fd.append('skills_gained', String(id)));
      if (imageFile) fd.append('supporting_image', imageFile);
      else if (removeImage) fd.append('remove_image', 'true');

      if (editing) {
        await experiencesService.update(editing.id, fd);
        toast.success('Experience updated successfully.');
      } else {
        await experiencesService.create(fd);
        toast.success('Experience added successfully.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save experience.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await experiencesService.remove(deleteTarget.id);
      toast.success('Experience deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Training &amp; Internships</h1>
          <p className="text-sm text-slate-600">
            Track your internships, industrial training programs, and practical roles.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Experience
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
            placeholder="Search organization or role..."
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
          <option value="">All Experience Types</option>
          {(metadata?.experience_types || []).map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        <select
          value={ongoingFilter}
          onChange={(e) => {
            setPage(1);
            setOngoingFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">Ongoing &amp; Completed</option>
          <option value="true">Ongoing Only</option>
          <option value="false">Completed Only</option>
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-6 w-6" />}
          title="No training or internship experiences yet"
          description="Add your internships, summer training, or volunteer roles to build a clear timeline."
          actionLabel="Add Experience"
          onAction={openCreate}
        />
      ) : (
        <>
          <div className="space-y-4">
            {items.map((exp) => (
              <div key={exp.id} className="card-surface p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{exp.role}</h3>
                      <Badge variant="default">{exp.experience_type_name}</Badge>
                      {exp.is_ongoing && <Badge variant="success">Ongoing</Badge>}
                    </div>
                    <p className="text-sm font-medium text-brand-700">{exp.organization}</p>
                    <p className="text-xs text-slate-500">
                      {formatMonthYear(exp.start_date)} –{' '}
                      {exp.is_ongoing ? 'Present' : formatMonthYear(exp.end_date)} (
                      {calculateDurationLabel(exp.start_date, exp.end_date, exp.is_ongoing)})
                      {exp.location ? ` • ${exp.location}` : ''}
                    </p>
                    {exp.description && (
                      <p className="pt-1 text-sm text-slate-600">{exp.description}</p>
                    )}
                    {exp.skills_gained_details.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {exp.skills_gained_details.map((s) => (
                          <Badge key={s.id} variant="brand">
                            {s.name}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {exp.supporting_image && (
                      <img
                        src={exp.supporting_image}
                        alt={exp.organization}
                        className="h-14 w-20 rounded-lg border border-slate-200 object-cover"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(exp)}
                      className="btn-secondary px-2.5 py-1.5 text-xs"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exp)}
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
        title={editing ? 'Edit Experience' : 'Add Training / Internship'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Organization Name *
              </label>
              <input
                type="text"
                maxLength={150}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Position / Role *</label>
              <input
                type="text"
                maxLength={100}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Experience Type *</label>
              <select
                value={experienceType}
                onChange={(e) => setExperienceType(e.target.value)}
                required
                className="input-field mt-1"
              >
                <option value="">Select Type</option>
                {(metadata?.experience_types || []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Location</label>
              <input
                type="text"
                maxLength={120}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Port Said, Cairo, Remote..."
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Start Date *</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">End Date</label>
              <input
                type="date"
                value={isOngoing ? '' : endDate}
                disabled={isOngoing}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isOngoing}
              onChange={(e) => {
                setIsOngoing(e.target.checked);
                if (e.target.checked) setEndDate('');
              }}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Currently working / participating here
          </label>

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

          <SkillMultiSelect
            label="Skills Gained (from approved skills)"
            skills={catalog}
            selectedIds={skillsGained}
            onChange={setSkillsGained}
          />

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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Experience'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Delete experience "${deleteTarget?.role} at ${deleteTarget?.organization}"?`}
      />
    </div>
  );
}
