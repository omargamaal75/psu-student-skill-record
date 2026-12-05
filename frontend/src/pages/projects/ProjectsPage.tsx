import { useCallback, useEffect, useState } from 'react';
import { Edit2, ExternalLink, FolderGit2, Github, Plus, Search, Trash2 } from 'lucide-react';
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
import { projectsService, skillsService } from '../../services/resourceService';
import { ApprovedSkill, ProjectItem } from '../../types';
import { extractApiError, formatMonthYear } from '../../utils/format';

export function ProjectsPage() {
  const { metadata } = useMetadata();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState<ProjectItem[]>([]);
  const [catalog, setCatalog] = useState<ApprovedSkill[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [techFilter, setTechFilter] = useState('');
  const [ordering, setOrdering] = useState('-start_date');

  const [detailItem, setDetailItem] = useState<ProjectItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectItem | null>(null);

  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [technologies, setTechnologies] = useState<number[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [statusVal, setStatusVal] = useState('Completed');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [role, setRole] = useState('');
  const [isTeamProject, setIsTeamProject] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await projectsService.list({
        page,
        search,
        status: statusFilter,
        technologies: techFilter,
        ordering,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load projects.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, techFilter, ordering, toast]);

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
    setTitle('');
    setSummary('');
    setDescription('');
    setCategory('');
    setTechnologies([]);
    setStartDate('');
    setEndDate('');
    setStatusVal('Completed');
    setRepositoryUrl('');
    setDemoUrl('');
    setRole('');
    setIsTeamProject(false);
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const openEdit = (item: ProjectItem) => {
    setEditing(item);
    setTitle(item.title);
    setSummary(item.summary);
    setDescription(item.description || '');
    setCategory(String(item.category));
    setTechnologies(item.technologies || []);
    setStartDate(item.start_date);
    setEndDate(item.end_date || '');
    setStatusVal(item.status);
    setRepositoryUrl(item.repository_url || '');
    setDemoUrl(item.demo_url || '');
    setRole(item.role || '');
    setIsTeamProject(item.is_team_project);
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
      fd.append('summary', summary);
      fd.append('description', description);
      fd.append('category', category);
      fd.append('start_date', startDate);
      fd.append('end_date', endDate || '');
      fd.append('status', statusVal);
      fd.append('repository_url', repositoryUrl);
      fd.append('demo_url', demoUrl);
      fd.append('role', role);
      fd.append('is_team_project', String(isTeamProject));
      technologies.forEach((id) => fd.append('technologies', String(id)));
      if (imageFile) fd.append('cover_image', imageFile);
      else if (removeImage) fd.append('remove_image', 'true');

      if (editing) {
        await projectsService.update(editing.id, fd);
        toast.success('Project updated successfully.');
      } else {
        await projectsService.create(fd);
        toast.success('Project added to your showcase.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save project.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectsService.remove(deleteTarget.id);
      toast.success('Project deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Projects Showcase</h1>
          <p className="text-sm text-slate-600">
            Showcase academic, graduation, and personal software or engineering projects.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search projects..."
            className="input-field pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          {(metadata?.project_statuses || []).map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={techFilter}
          onChange={(e) => {
            setPage(1);
            setTechFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Technologies</option>
          {catalog.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="input-field"
        >
          <option value="-start_date">Newest First</option>
          <option value="start_date">Oldest First</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="h-6 w-6" />}
          title="No projects showcased yet"
          description="Highlight what you have built—complete with technologies used, cover image, and repository links."
          actionLabel="Add Project"
          onAction={openCreate}
        />
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2">
            {items.map((proj) => (
              <article key={proj.id} className="card-surface flex flex-col overflow-hidden">
                {proj.cover_image && (
                  <img
                    src={proj.cover_image}
                    alt={proj.title}
                    className="h-44 w-full border-b border-slate-100 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => setDetailItem(proj)}
                        className="text-left text-base font-bold text-slate-900 hover:text-brand-600"
                      >
                        {proj.title}
                      </button>
                      <p className="text-xs text-slate-500">
                        {proj.category_name} • {formatMonthYear(proj.start_date)}
                        {proj.end_date ? ` – ${formatMonthYear(proj.end_date)}` : ''}
                      </p>
                    </div>
                    <Badge
                      variant={
                        proj.status === 'Completed'
                          ? 'success'
                          : proj.status === 'In Progress'
                            ? 'brand'
                            : 'neutral'
                      }
                    >
                      {proj.status}
                    </Badge>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-600">{proj.summary}</p>

                  {proj.technologies_details.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.technologies_details.map((t) => (
                        <Badge key={t.id} variant="neutral">
                          {t.name}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-3">
                      {proj.repository_url && (
                        <a
                          href={proj.repository_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-brand-600"
                        >
                          <Github className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}
                      {proj.demo_url && (
                        <a
                          href={proj.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live Demo
                        </a>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailItem(proj)}
                        className="btn-secondary px-2.5 py-1.5 text-xs"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(proj)}
                        className="btn-secondary px-2.5 py-1.5 text-xs"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(proj)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      {/* Project Detail Modal */}
      <Modal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title || ''}
        subtitle={`${detailItem?.category_name} • ${detailItem?.status}`}
      >
        {detailItem && (
          <div className="space-y-4">
            {detailItem.cover_image && (
              <img
                src={detailItem.cover_image}
                alt={detailItem.title}
                className="max-h-64 w-full rounded-xl border border-slate-200 object-cover"
              />
            )}
            <p className="text-sm font-medium text-slate-800">{detailItem.summary}</p>
            {detailItem.description && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {detailItem.description}
              </p>
            )}
            <div className="text-xs text-slate-500">
              Timeline: {formatMonthYear(detailItem.start_date)}
              {detailItem.end_date ? ` – ${formatMonthYear(detailItem.end_date)}` : ''}
              {detailItem.role ? ` • Role: ${detailItem.role}` : ''}
              {detailItem.is_team_project ? ' • Team Project' : ''}
            </div>
            {detailItem.technologies_details.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {detailItem.technologies_details.map((t) => (
                  <Badge key={t.id} variant="brand">
                    {t.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Project' : 'Add Project'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Project Title *</label>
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
                {(metadata?.project_categories || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">Short Summary *</label>
              <CharacterCounter current={summary.length} max={250} />
            </div>
            <input
              type="text"
              maxLength={250}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              required
              placeholder="One-sentence overview of what this project achieves."
              className="input-field mt-1"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">
                Detailed Description
              </label>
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

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Status *</label>
              <select
                value={statusVal}
                onChange={(e) => setStatusVal(e.target.value)}
                className="input-field mt-1"
              >
                {(metadata?.project_statuses || []).map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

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
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Role in the Project
              </label>
              <input
                type="text"
                maxLength={100}
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g., Full-Stack Developer"
                className="input-field mt-1"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={isTeamProject}
                  onChange={(e) => setIsTeamProject(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                Team Project
              </label>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                GitHub Repository URL (HTTPS)
              </label>
              <input
                type="url"
                value={repositoryUrl}
                onChange={(e) => setRepositoryUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Live Demo URL (HTTPS)
              </label>
              <input
                type="url"
                value={demoUrl}
                onChange={(e) => setDemoUrl(e.target.value)}
                placeholder="https://..."
                className="input-field mt-1"
              />
            </div>
          </div>

          <SkillMultiSelect
            label="Technologies Used (from approved skills)"
            skills={catalog}
            selectedIds={technologies}
            onChange={setTechnologies}
          />

          <ImageUploadField
            label="Project Cover Image"
            currentImageUrl={editing?.cover_image}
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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Project'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Delete project "${deleteTarget?.title}" permanently?`}
      />
    </div>
  );
}
