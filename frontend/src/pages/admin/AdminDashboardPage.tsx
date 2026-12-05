import { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Globe,
  Layers,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';

import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../context/ToastContext';
import { useMetadata } from '../../hooks/useMetadata';
import { adminService } from '../../services/resourceService';
import {
  AdminOverview,
  AdminStudentAccount,
  ApprovedPlatform,
  ApprovedSkill,
  OptionItem,
  SkillRequest,
} from '../../types';
import { extractApiError, formatDate } from '../../utils/format';

type AdminTab = 'overview' | 'students' | 'skills' | 'requests' | 'categories' | 'platforms';

const CATEGORY_GROUPS = [
  { key: 'skill-categories', label: 'Skill Categories', endpoint: '/admin/skill-categories/' },
  { key: 'course-categories', label: 'Course Categories', endpoint: '/admin/course-categories/' },
  { key: 'experience-types', label: 'Experience Types', endpoint: '/admin/experience-types/' },
  { key: 'project-categories', label: 'Project Categories', endpoint: '/admin/project-categories/' },
  { key: 'activity-types', label: 'Activity Types', endpoint: '/admin/activity-types/' },
  {
    key: 'achievement-categories',
    label: 'Achievement Categories',
    endpoint: '/admin/achievement-categories/',
  },
];

export function AdminDashboardPage() {
  const toast = useToast();
  const { reload: reloadMetadata } = useMetadata();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [students, setStudents] = useState<AdminStudentAccount[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [skills, setSkills] = useState<ApprovedSkill[]>([]);
  const [skillRequests, setSkillRequests] = useState<SkillRequest[]>([]);
  const [platforms, setPlatforms] = useState<ApprovedPlatform[]>([]);
  const [selectedCatGroup, setSelectedCatGroup] = useState(CATEGORY_GROUPS[0]);
  const [categoryOptions, setCategoryOptions] = useState<OptionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Add skill state
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState('');
  const [skillCats, setSkillCats] = useState<OptionItem[]>([]);

  // Add category option state
  const [newOptionName, setNewOptionName] = useState('');

  // Reject request modal
  const [rejectTarget, setRejectTarget] = useState<SkillRequest | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Platform modal
  const [platModalOpen, setPlatModalOpen] = useState(false);
  const [platName, setPlatName] = useState('');
  const [platDomains, setPlatDomains] = useState('');
  const [platSubdomains, setPlatSubdomains] = useState(true);

  const loadOverview = useCallback(async () => {
    const data = await adminService.getOverview();
    setOverview(data);
  }, []);

  const loadStudents = useCallback(async () => {
    const res = await adminService.listStudents({ search: studentSearch, page_size: 50 });
    setStudents(res.results);
  }, [studentSearch]);

  const loadSkills = useCallback(async () => {
    const [skRes, catRes] = await Promise.all([
      adminService.listAdminSkills({ page_size: 100 }),
      adminService.listOptions('/admin/skill-categories/'),
    ]);
    setSkills(skRes.results);
    setSkillCats(catRes);
  }, []);

  const loadRequests = useCallback(async () => {
    const res = await adminService.listSkillRequests({ page_size: 50 });
    setSkillRequests(res.results);
  }, []);

  const loadCategoryGroup = useCallback(async () => {
    const data = await adminService.listOptions(selectedCatGroup.endpoint);
    setCategoryOptions(data);
  }, [selectedCatGroup]);

  const loadPlatforms = useCallback(async () => {
    const data = await adminService.listPlatforms();
    setPlatforms(data);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        if (tab === 'overview') await loadOverview();
        else if (tab === 'students') await loadStudents();
        else if (tab === 'skills') await loadSkills();
        else if (tab === 'requests') await loadRequests();
        else if (tab === 'categories') await loadCategoryGroup();
        else if (tab === 'platforms') await loadPlatforms();
      } catch (err) {
        if (active) toast.error(extractApiError(err, 'Failed to load admin data.'));
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [
    tab,
    loadOverview,
    loadStudents,
    loadSkills,
    loadRequests,
    loadCategoryGroup,
    loadPlatforms,
    toast,
  ]);

  const handleToggleStudent = async (student: AdminStudentAccount) => {
    try {
      await adminService.toggleStudentActive(student.id, !student.is_active);
      toast.success(
        `Account ${student.email} ${!student.is_active ? 'activated' : 'deactivated'}.`,
      );
      loadStudents();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim() || !newSkillCat) return;
    try {
      await adminService.createSkill({
        name: newSkillName.trim(),
        category: Number(newSkillCat),
        is_active: true,
      });
      toast.success('Approved skill created.');
      setNewSkillName('');
      loadSkills();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleToggleSkillActive = async (skill: ApprovedSkill) => {
    try {
      await adminService.updateSkill(skill.id, { is_active: !skill.is_active });
      toast.success(`Skill "${skill.name}" updated.`);
      loadSkills();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleApproveRequest = async (req: SkillRequest) => {
    try {
      await adminService.approveSkillRequest(req.id);
      toast.success(`Approved "${req.name}" and added to skill catalog.`);
      loadRequests();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleRejectRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    try {
      await adminService.rejectSkillRequest(rejectTarget.id, rejectReason);
      toast.info(`Rejected "${rejectTarget.name}".`);
      setRejectTarget(null);
      setRejectReason('');
      loadRequests();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleCreateCategoryOption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOptionName.trim()) return;
    try {
      await adminService.createOption(selectedCatGroup.endpoint, {
        name: newOptionName.trim(),
        is_active: true,
      });
      toast.success('Option created.');
      setNewOptionName('');
      loadCategoryGroup();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleToggleOption = async (opt: OptionItem) => {
    try {
      await adminService.updateOption(selectedCatGroup.endpoint, opt.id, {
        is_active: !opt.is_active,
      });
      loadCategoryGroup();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleCreatePlatform = async (e: React.FormEvent) => {
    e.preventDefault();
    const domains = platDomains
      .split(',')
      .map((d) => d.trim().toLowerCase())
      .filter(Boolean);
    try {
      await adminService.createPlatform({
        name: platName.trim(),
        allowed_domains: domains,
        allow_subdomains: platSubdomains,
        icon: 'globe',
        is_active: true,
      });
      toast.success('Approved platform added.');
      setPlatModalOpen(false);
      setPlatName('');
      setPlatDomains('');
      loadPlatforms();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const handleTogglePlatform = async (plat: ApprovedPlatform) => {
    try {
      await adminService.updatePlatform(plat.id, { is_active: !plat.is_active });
      loadPlatforms();
      reloadMetadata();
    } catch (err) {
      toast.error(extractApiError(err));
    }
  };

  const tabs: { id: AdminTab; label: string; icon: typeof ShieldCheck }[] = [
    { id: 'overview', label: 'Overview', icon: ShieldCheck },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'skills', label: 'Approved Skills', icon: Sparkles },
    { id: 'requests', label: 'Skill Requests', icon: Check },
    { id: 'categories', label: 'Categories', icon: Layers },
    { id: 'platforms', label: 'Approved Platforms', icon: Globe },
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          <ShieldCheck className="h-3.5 w-3.5" />
          Protected Administration Area
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Platform Administration</h1>
        <p className="text-sm text-slate-600">
          Manage student accounts, approved skills, controlled categories, and allowed link domains.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <CardSkeleton count={4} />
      ) : (
        <>
          {tab === 'overview' && overview && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Students', value: overview.total_students },
                { label: 'Active Students', value: overview.active_students },
                { label: 'Public Profiles', value: overview.public_profiles },
                { label: 'Approved Skills', value: overview.total_approved_skills },
                { label: 'Pending Skill Requests', value: overview.pending_skill_requests },
                { label: 'Total Projects', value: overview.total_projects },
                { label: 'Total Courses', value: overview.total_courses },
                { label: 'Total Experiences', value: overview.total_experiences },
                { label: 'Total Achievements', value: overview.total_achievements },
                { label: 'Total Activities', value: overview.total_activities },
              ].map((stat) => (
                <div key={stat.label} className="card-surface p-5">
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'students' && (
            <div className="space-y-4">
              <div className="card-surface p-4">
                <div className="relative max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search students by name, email, or faculty..."
                    className="input-field pl-9"
                  />
                </div>
              </div>

              <div className="card-surface overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Faculty / Dept</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Joined</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {students.map((st) => (
                      <tr key={st.id}>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-slate-900">
                            {st.full_name || 'Administrator'}
                          </p>
                          <p className="text-xs text-slate-500">{st.email}</p>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {st.faculty ? `${st.faculty} • ${st.department}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1.5">
                            <Badge variant={st.is_active ? 'success' : 'danger'}>
                              {st.is_active ? 'Active' : 'Inactive'}
                            </Badge>
                            {st.is_staff && <Badge variant="brand">Admin</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {formatDate(st.date_joined)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {!st.is_staff && (
                            <button
                              type="button"
                              onClick={() => handleToggleStudent(st)}
                              className="btn-secondary px-3 py-1 text-xs"
                            >
                              {st.is_active ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'skills' && (
            <div className="space-y-4">
              <form
                onSubmit={handleCreateSkill}
                className="card-surface flex flex-wrap items-end gap-3 p-4"
              >
                <div className="min-w-[200px] flex-1">
                  <label className="block text-xs font-medium text-slate-700">New Skill Name</label>
                  <input
                    type="text"
                    value={newSkillName}
                    onChange={(e) => setNewSkillName(e.target.value)}
                    placeholder="e.g., GraphQL"
                    className="input-field mt-1"
                    required
                  />
                </div>
                <div className="min-w-[200px]">
                  <label className="block text-xs font-medium text-slate-700">Category</label>
                  <select
                    value={newSkillCat}
                    onChange={(e) => setNewSkillCat(e.target.value)}
                    className="input-field mt-1"
                    required
                  >
                    <option value="">Select Category</option>
                    {skillCats.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Skill
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((s) => (
                  <div
                    key={s.id}
                    className="card-surface flex items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.category_name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSkillActive(s)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        s.is_active
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {s.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'requests' && (
            <div className="space-y-3">
              {skillRequests.length === 0 ? (
                <div className="card-surface p-8 text-center text-sm text-slate-500">
                  No student skill requests found.
                </div>
              ) : (
                skillRequests.map((req) => (
                  <div
                    key={req.id}
                    className="card-surface flex flex-wrap items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-base font-bold text-slate-900">{req.name}</p>
                        <Badge variant="neutral">{req.category_name}</Badge>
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
                      <p className="mt-1 text-xs text-slate-500">
                        Requested by {req.student_name} • {formatDate(req.created_at)}
                      </p>
                      {req.justification && (
                        <p className="mt-1.5 text-sm text-slate-600">{req.justification}</p>
                      )}
                    </div>

                    {req.status === 'Pending' && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleApproveRequest(req)}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRejectTarget(req);
                            setRejectReason('');
                          }}
                          className="btn-danger px-3 py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {CATEGORY_GROUPS.map((grp) => (
                  <button
                    key={grp.key}
                    type="button"
                    onClick={() => setSelectedCatGroup(grp)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      selectedCatGroup.key === grp.key
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-700 ring-1 ring-slate-200'
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleCreateCategoryOption}
                className="card-surface flex flex-wrap items-end gap-3 p-4"
              >
                <div className="min-w-[220px] flex-1">
                  <label className="block text-xs font-medium text-slate-700">
                    Add {selectedCatGroup.label.slice(0, -1)}
                  </label>
                  <input
                    type="text"
                    value={newOptionName}
                    onChange={(e) => setNewOptionName(e.target.value)}
                    className="input-field mt-1"
                    required
                  />
                </div>
                <button type="submit" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Add Option
                </button>
              </form>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {categoryOptions.map((opt) => (
                  <div
                    key={opt.id}
                    className="card-surface flex items-center justify-between p-4"
                  >
                    <span className="text-sm font-medium text-slate-900">{opt.name}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleOption(opt)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        opt.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {opt.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'platforms' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPlatModalOpen(true)}
                  className="btn-primary"
                >
                  <Plus className="h-4 w-4" />
                  Add Approved Platform
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {platforms.map((plat) => (
                  <div
                    key={plat.id}
                    className="card-surface flex items-center justify-between gap-4 p-5"
                  >
                    <div>
                      <p className="text-base font-bold text-slate-900">{plat.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Allowed domains: {plat.allowed_domains.join(', ')}
                      </p>
                      <p className="text-xs text-slate-400">
                        Subdomains: {plat.allow_subdomains ? 'Allowed' : 'Exact domain only'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePlatform(plat)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        plat.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {plat.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Reject Request Modal */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject "${rejectTarget?.name}"`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRejectRequest} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Reason for Rejection *
            </label>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              required
              className="input-field mt-1"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectTarget(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-danger">
              Reject Request
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Platform Modal */}
      <Modal
        open={platModalOpen}
        onClose={() => setPlatModalOpen(false)}
        title="Add Approved Platform"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleCreatePlatform} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Platform Name *</label>
            <input
              type="text"
              value={platName}
              onChange={(e) => setPlatName(e.target.value)}
              placeholder="e.g., Kaggle"
              required
              className="input-field mt-1"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Allowed Domains (comma-separated) *
            </label>
            <input
              type="text"
              value={platDomains}
              onChange={(e) => setPlatDomains(e.target.value)}
              placeholder="kaggle.com"
              required
              className="input-field mt-1"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={platSubdomains}
              onChange={(e) => setPlatSubdomains(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600"
            />
            Allow subdomains (e.g., www.kaggle.com)
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPlatModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Platform
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
