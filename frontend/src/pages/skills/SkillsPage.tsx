import { useCallback, useEffect, useState } from 'react';
import { Edit2, HelpCircle, Plus, Search, Sparkles, Trash2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import { Badge } from '../../components/common/Badge';
import { CharacterCounter } from '../../components/common/CharacterCounter';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { skillsService } from '../../services/resourceService';
import { ApprovedSkill, SkillRequest, StudentSkill } from '../../types';
import { extractApiError } from '../../utils/format';

export function SkillsPage() {
  const { metadata } = useMetadata();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [skills, setSkills] = useState<StudentSkill[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [catalog, setCatalog] = useState<ApprovedSkill[]>([]);
  const [requests, setRequests] = useState<SkillRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [proficiencyFilter, setProficiencyFilter] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<StudentSkill | null>(null);
  const [skillId, setSkillId] = useState('');
  const [proficiency, setProficiency] = useState('Intermediate');
  const [yearsExp, setYearsExp] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  // Skill Request Modal
  const [requestOpen, setRequestOpen] = useState(false);
  const [reqName, setReqName] = useState('');
  const [reqCategory, setReqCategory] = useState('');
  const [reqJustification, setReqJustification] = useState('');
  const [requesting, setRequesting] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<StudentSkill | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    try {
      const res = await skillsService.listMySkills({
        page,
        search,
        skill__category: categoryFilter,
        proficiency_level: proficiencyFilter,
      });
      setSkills(res.results);
      setTotalCount(res.count);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load skills.'));
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, proficiencyFilter, toast]);

  const loadCatalogAndRequests = useCallback(async () => {
    try {
      const [catRes, reqRes] = await Promise.all([
        skillsService.listApprovedSkills(),
        skillsService.listMySkillRequests(),
      ]);
      setCatalog(catRes);
      setRequests(reqRes.results);
    } catch {
      // handled silently
    }
  }, []);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  useEffect(() => {
    loadCatalogAndRequests();
  }, [loadCatalogAndRequests]);

  useEffect(() => {
    if (searchParams.get('action') === 'new') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const openCreateModal = () => {
    setEditing(null);
    setSkillId('');
    setProficiency('Intermediate');
    setYearsExp('');
    setDescription('');
    setModalOpen(true);
  };

  const openEditModal = (item: StudentSkill) => {
    setEditing(item);
    setSkillId(String(item.skill));
    setProficiency(item.proficiency_level);
    setYearsExp(item.years_of_experience ?? '');
    setDescription(item.description || '');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillId) {
      toast.error('Please select an approved skill.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        skill: Number(skillId),
        proficiency_level: proficiency,
        years_of_experience: yearsExp ? yearsExp : null,
        description,
      };
      if (editing) {
        await skillsService.updateMySkill(editing.id, payload);
        toast.success('Skill updated successfully.');
      } else {
        await skillsService.createMySkill(payload);
        toast.success('Skill added to your record.');
      }
      setModalOpen(false);
      loadSkills();
    } catch (err) {
      toast.error(extractApiError(err, 'Could not save skill.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await skillsService.deleteMySkill(deleteTarget.id);
      toast.success('Skill removed.');
      setDeleteTarget(null);
      loadSkills();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName.trim() || !reqCategory) {
      toast.error('Please enter a skill name and category.');
      return;
    }
    setRequesting(true);
    try {
      await skillsService.createSkillRequest({
        name: reqName.trim(),
        category: Number(reqCategory),
        justification: reqJustification.trim(),
      });
      toast.success('Skill request submitted for administrator review.');
      setRequestOpen(false);
      setReqName('');
      setReqCategory('');
      setReqJustification('');
      loadCatalogAndRequests();
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setRequesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Skills &amp; Competencies</h1>
          <p className="text-sm text-slate-600">
            Select from administrator-approved technical and soft skills to build your skill matrix.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => setRequestOpen(true)} className="btn-secondary">
            <HelpCircle className="h-4 w-4" />
            Request a Skill
          </button>
          <button type="button" onClick={openCreateModal} className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Skill
          </button>
        </div>
      </div>

      {/* Filters */}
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
            placeholder="Search skills..."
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
          {(metadata?.skill_categories || []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={proficiencyFilter}
          onChange={(e) => {
            setPage(1);
            setProficiencyFilter(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Proficiency Levels</option>
          {(metadata?.proficiency_levels || []).map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <CardSkeleton count={6} />
      ) : skills.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="No skills added yet"
          description="Add your technical and soft skills from the approved catalog so they appear on your professional profile."
          actionLabel="Add Your First Skill"
          onAction={openCreateModal}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((item) => (
              <div key={item.id} className="card-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{item.skill_name}</h3>
                      <p className="text-xs text-slate-500">{item.category_name}</p>
                    </div>
                    <Badge variant="brand">{item.proficiency_level}</Badge>
                  </div>

                  {item.years_of_experience && (
                    <p className="mt-2 text-xs font-medium text-slate-600">
                      {item.years_of_experience} yr(s) experience
                    </p>
                  )}

                  {item.description && (
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600">{item.description}</p>
                  )}
                </div>

                <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="btn-secondary px-2.5 py-1.5 text-xs"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalCount={totalCount} onPageChange={setPage} />
        </>
      )}

      {/* Skill Requests Status */}
      {requests.length > 0 && (
        <section className="card-surface p-5">
          <h2 className="text-sm font-bold text-slate-900">Your Skill Requests</h2>
          <div className="mt-3 divide-y divide-slate-100">
            {requests.map((req) => (
              <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {req.name}{' '}
                    <span className="text-xs font-normal text-slate-500">({req.category_name})</span>
                  </p>
                  {req.admin_note && (
                    <p className="text-xs text-slate-500">Note: {req.admin_note}</p>
                  )}
                </div>
                <Badge
                  variant={
                    req.status === 'Approved'
                      ? 'success'
                      : req.status === 'Rejected'
                        ? 'danger'
                        : 'warning'
                  }
                >
                  {req.status}
                </Badge>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Add/Edit Skill Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Skill' : 'Add Approved Skill'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Approved Skill *</label>
            <select
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              disabled={Boolean(editing)}
              className="input-field mt-1"
              required
            >
              <option value="">Select a skill</option>
              {catalog.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category_name})
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Proficiency Level *
              </label>
              <select
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value)}
                className="input-field mt-1"
              >
                {(metadata?.proficiency_levels || []).map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Years of Experience <span className="text-xs text-slate-400">(optional)</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="50"
                value={yearsExp}
                onChange={(e) => setYearsExp(e.target.value)}
                placeholder="e.g., 1.5"
                className="input-field mt-1"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-slate-700">
                Description <span className="text-xs text-slate-400">(optional)</span>
              </label>
              <CharacterCounter current={description.length} max={2000} />
            </div>
            <textarea
              rows={3}
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="How have you applied this skill in coursework or projects?"
              className="input-field mt-1"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Skill'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Request Skill Modal */}
      <Modal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        title="Request a New Approved Skill"
        subtitle="Need a skill not listed yet? Submit it for administrator approval."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmitRequest} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Skill Name *</label>
            <input
              type="text"
              maxLength={100}
              value={reqName}
              onChange={(e) => setReqName(e.target.value)}
              placeholder="e.g., Kubernetes"
              className="input-field mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Category *</label>
            <select
              value={reqCategory}
              onChange={(e) => setReqCategory(e.target.value)}
              className="input-field mt-1"
              required
            >
              <option value="">Select Category</option>
              {(metadata?.skill_categories || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Justification</label>
            <textarea
              rows={3}
              maxLength={500}
              value={reqJustification}
              onChange={(e) => setReqJustification(e.target.value)}
              placeholder="Briefly explain where this skill is used."
              className="input-field mt-1"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setRequestOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={requesting} className="btn-primary">
              {requesting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        message={`Remove "${deleteTarget?.skill_name}" from your skills record?`}
      />
    </div>
  );
}
