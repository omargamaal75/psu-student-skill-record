import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Edit2, ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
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
import { coursesService } from '../../services/resourceService';
import { CourseCertification } from '../../types';
import { extractApiError, formatDate } from '../../utils/format';

export function CoursesPage() {
  const { metadata } = useMetadata();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState<CourseCertification[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [ordering, setOrdering] = useState('-issue_date');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CourseCertification | null>(null);
  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [category, setCategory] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expirationDate, setExpirationDate] = useState('');
  const [credentialId, setCredentialId] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<CourseCertification | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await coursesService.list({
        page,
        search,
        category: categoryFilter,
        ordering,
      });
      setItems(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load courses.'));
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
    setProvider('');
    setCategory('');
    setIssueDate('');
    setExpirationDate('');
    setCredentialId('');
    setCredentialUrl('');
    setDescription('');
    setImageFile(null);
    setRemoveImage(false);
    setModalOpen(true);
  };

  const openEdit = (item: CourseCertification) => {
    setEditing(item);
    setTitle(item.title);
    setProvider(item.provider);
    setCategory(String(item.category));
    setIssueDate(item.issue_date);
    setExpirationDate(item.expiration_date || '');
    setCredentialId(item.credential_id || '');
    setCredentialUrl(item.credential_url || '');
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
      fd.append('provider', provider);
      fd.append('category', category);
      fd.append('issue_date', issueDate);
      fd.append('expiration_date', expirationDate || '');
      fd.append('credential_id', credentialId);
      fd.append('credential_url', credentialUrl);
      fd.append('description', description);
      if (imageFile) fd.append('supporting_image', imageFile);
      else if (removeImage) fd.append('remove_image', 'true');

      if (editing) {
        await coursesService.update(editing.id, fd);
        toast.success('Course updated successfully.');
      } else {
        await coursesService.create(fd);
        toast.success('Course added successfully.');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save course.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await coursesService.remove(deleteTarget.id);
      toast.success('Course deleted.');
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
          <h1 className="text-2xl font-bold text-slate-900">Courses &amp; Certifications</h1>
          <p className="text-sm text-slate-600">
            Document your completed courses, training tracks, and verified credentials.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Course / Certification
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
            placeholder="Search by title or provider..."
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
          {(metadata?.course_categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={ordering}
          onChange={(e) => setOrdering(e.target.value)}
          className="input-field"
        >
          <option value="-issue_date">Newest Issue Date</option>
          <option value="issue_date">Oldest Issue Date</option>
          <option value="title">Title (A–Z)</option>
        </select>
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No courses or certifications yet"
          description="Record courses from Coursera, edX, ITI, ALX, or university programs."
          actionLabel="Add Course or Certification"
          onAction={openCreate}
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div key={item.id} className="card-surface flex flex-col overflow-hidden">
                {item.supporting_image && (
                  <img
                    src={item.supporting_image}
                    alt={item.title}
                    className="h-40 w-full border-b border-slate-100 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                      <p className="text-sm font-medium text-brand-700">{item.provider}</p>
                    </div>
                    <Badge variant="neutral">{item.category_name}</Badge>
                  </div>

                  <p className="mt-2 text-xs text-slate-500">
                    Issued: {formatDate(item.issue_date)}
                    {item.expiration_date ? ` • Expires: ${formatDate(item.expiration_date)}` : ''}
                    {item.credential_id ? ` • ID: ${item.credential_id}` : ''}
                  </p>

                  {item.description && (
                    <p className="mt-2.5 text-sm text-slate-600">{item.description}</p>
                  )}

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      {item.credential_url && (
                        <a
                          href={item.credential_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                        >
                          Verify Credential
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="btn-secondary px-2.5 py-1.5 text-xs"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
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
        title={editing ? 'Edit Course / Certification' : 'Add Course / Certification'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Title *</label>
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
              <label className="block text-sm font-medium text-slate-700">
                Provider / Organization *
              </label>
              <input
                type="text"
                maxLength={150}
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="Coursera, edX, ITI, ALX..."
                required
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="input-field mt-1"
              >
                <option value="">Select Category</option>
                {(metadata?.course_categories || []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Issue Date *</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                required
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Expiration Date <span className="text-xs text-slate-400">(optional)</span>
              </label>
              <input
                type="date"
                value={expirationDate}
                onChange={(e) => setExpirationDate(e.target.value)}
                className="input-field mt-1"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">Credential ID</label>
              <input
                type="text"
                maxLength={100}
                value={credentialId}
                onChange={(e) => setCredentialId(e.target.value)}
                className="input-field mt-1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Credential URL (HTTPS)
              </label>
              <input
                type="url"
                value={credentialUrl}
                onChange={(e) => setCredentialUrl(e.target.value)}
                placeholder="https://..."
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">Short Description</label>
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
            label="Supporting Certificate Image"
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
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Course'}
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
