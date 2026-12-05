import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  ExternalLink,
  FolderGit2,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Palette,
  Sparkles,
} from 'lucide-react';

import { PublicStudentProfile } from '../../types';
import { calculateDurationLabel, formatDate, formatMonthYear, getInitials } from '../../utils/format';
import { Badge } from '../common/Badge';

function getPlatformIcon(iconName: string) {
  switch (iconName.toLowerCase()) {
    case 'linkedin':
      return <Linkedin className="h-4 w-4" />;
    case 'github':
      return <Github className="h-4 w-4" />;
    case 'palette':
      return <Palette className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
}

export function PublicProfileView({
  profile,
  isPreview = false,
}: {
  profile: PublicStudentProfile;
  isPreview?: boolean;
}) {
  const groupedSkills = profile.skills.reduce<Record<string, typeof profile.skills>>((acc, item) => {
    const key = item.category_name || 'Skills';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {isPreview && !profile.is_public && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <strong>Private Profile Preview:</strong> Your profile is currently set to{' '}
          <span className="font-semibold">Private</span>. Anonymous visitors cannot see this page
          until you switch visibility to Public in My Profile or Settings.
        </div>
      )}

      {/* Header Card */}
      <section className="card-surface overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-brand-700 via-brand-600 to-indigo-600" />
        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              {profile.profile_picture ? (
                <img
                  src={profile.profile_picture}
                  alt={profile.full_name}
                  className="h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-md"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-brand-100 text-2xl font-bold text-brand-700 shadow-md">
                  {getInitials(profile.full_name)}
                </div>
              )}

              <div className="pt-1">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {profile.full_name}
                </h1>
                {profile.professional_title && (
                  <p className="mt-0.5 text-base font-medium text-brand-700">
                    {profile.professional_title}
                  </p>
                )}
              </div>
            </div>

            {profile.professional_links.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profile.professional_links.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {getPlatformIcon(link.platform_icon)}
                    <span>{link.display_label || link.platform_name}</span>
                    <ExternalLink className="h-3 w-3 text-slate-400" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-brand-600" />
              {profile.faculty} — {profile.department}
            </span>
            <span>
              {profile.academic_year}
              {profile.graduation_year ? ` (Class of ${profile.graduation_year})` : ''}
            </span>
            {profile.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-400" />
                {profile.location}
              </span>
            )}
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 text-brand-600 hover:underline"
              >
                <Mail className="h-4 w-4" />
                {profile.email}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* About Section */}
      {(profile.bio || profile.career_interests) && (
        <section className="card-surface p-6">
          <h2 className="text-lg font-bold text-slate-900">About</h2>
          {profile.bio && (
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {profile.bio}
            </p>
          )}
          {profile.career_interests && (
            <div className="mt-4 rounded-lg bg-slate-50 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Career Interests
              </p>
              <p className="mt-1 text-sm text-slate-700">{profile.career_interests}</p>
            </div>
          )}
        </section>
      )}

      {/* Skills Section */}
      {profile.skills.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Skills &amp; Competencies</h2>
          </div>
          <div className="mt-4 space-y-5">
            {Object.entries(groupedSkills).map(([categoryName, items]) => (
              <div key={categoryName}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {categoryName}
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5"
                    >
                      <span className="text-sm font-medium text-slate-900">{item.skill_name}</span>
                      <Badge variant="brand">{item.proficiency_level}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects Showcase */}
      {profile.projects.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Projects Showcase</h2>
          </div>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            {profile.projects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                {project.cover_image && (
                  <img
                    src={project.cover_image}
                    alt={project.title}
                    className="h-44 w-full border-b border-slate-100 object-cover"
                  />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{project.title}</h3>
                      <p className="text-xs text-slate-500">
                        {project.category_name} • {formatMonthYear(project.start_date)}
                        {project.end_date ? ` – ${formatMonthYear(project.end_date)}` : ''}
                      </p>
                    </div>
                    <Badge
                      variant={
                        project.status === 'Completed'
                          ? 'success'
                          : project.status === 'In Progress'
                            ? 'brand'
                            : 'neutral'
                      }
                    >
                      {project.status}
                    </Badge>
                  </div>

                  <p className="mt-2.5 text-sm text-slate-700">{project.summary}</p>

                  {project.role && (
                    <p className="mt-2 text-xs text-slate-500">
                      Role: <span className="font-medium text-slate-700">{project.role}</span>
                      {project.is_team_project ? ' (Team Project)' : ''}
                    </p>
                  )}

                  {project.technologies_details.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologies_details.map((tech) => (
                        <Badge key={tech.id} variant="neutral">
                          {tech.name}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {(project.repository_url || project.demo_url) && (
                    <div className="mt-auto flex flex-wrap gap-3 pt-4">
                      {project.repository_url && (
                        <a
                          href={project.repository_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-brand-600"
                        >
                          <Github className="h-3.5 w-3.5" />
                          Source Code
                        </a>
                      )}
                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Training & Internships */}
      {profile.experiences.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Training &amp; Internships</h2>
          </div>
          <div className="mt-5 space-y-5 border-l-2 border-slate-200 pl-5">
            {profile.experiences.map((exp) => (
              <div key={exp.id} className="relative">
                <span className="absolute -left-[27px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-600" />
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{exp.role}</h3>
                    <p className="text-sm font-medium text-brand-700">{exp.organization}</p>
                  </div>
                  <div className="text-right text-xs text-slate-500">
                    <p>
                      {formatMonthYear(exp.start_date)} –{' '}
                      {exp.is_ongoing ? 'Present' : formatMonthYear(exp.end_date)}
                    </p>
                    <p>{calculateDurationLabel(exp.start_date, exp.end_date, exp.is_ongoing)}</p>
                  </div>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Badge variant="default">{exp.experience_type_name}</Badge>
                  {exp.is_ongoing && <Badge variant="success">Ongoing</Badge>}
                  {exp.location && <span className="text-xs text-slate-500">{exp.location}</span>}
                </div>
                {exp.description && (
                  <p className="mt-2 whitespace-pre-line text-sm text-slate-600">{exp.description}</p>
                )}
                {exp.skills_gained_details.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {exp.skills_gained_details.map((s) => (
                      <Badge key={s.id} variant="brand">
                        {s.name}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Courses & Certifications */}
      {profile.courses.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Courses &amp; Certifications</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {profile.courses.map((course) => (
              <div key={course.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{course.title}</h3>
                    <p className="text-xs font-medium text-slate-600">{course.provider}</p>
                  </div>
                  <Badge variant="neutral">{course.category_name}</Badge>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Issued: {formatDate(course.issue_date)}
                  {course.expiration_date ? ` • Expires: ${formatDate(course.expiration_date)}` : ''}
                </p>
                {course.description && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{course.description}</p>
                )}
                {course.credential_url && (
                  <a
                    href={course.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    Verify Credential
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Activities & Workshops */}
      {profile.activities.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-slate-900">Workshops &amp; University Activities</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {profile.activities.map((act) => (
              <div key={act.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">{act.title}</h3>
                  <Badge variant="default">{act.activity_type_name}</Badge>
                </div>
                <p className="mt-1 text-xs font-medium text-slate-600">
                  {act.organizer} • {formatDate(act.date)}
                </p>
                {act.participation_role && (
                  <p className="mt-1 text-xs text-brand-700">Role: {act.participation_role}</p>
                )}
                {act.description && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{act.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Competitions & Achievements */}
      {profile.achievements.length > 0 && (
        <section className="card-surface p-6">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-bold text-slate-900">Competitions &amp; Achievements</h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {profile.achievements.map((ach) => (
              <div key={ach.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{ach.title}</h3>
                    <p className="text-xs font-medium text-slate-600">{ach.issuing_organization}</p>
                  </div>
                  {ach.result && <Badge variant="warning">{ach.result}</Badge>}
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  {ach.category_name} • {formatDate(ach.date)}
                </p>
                {ach.description && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{ach.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="py-4 text-center text-xs text-slate-500">
        Built with <span className="font-semibold text-slate-700">PSU Student Skill Record</span>.
      </div>
    </div>
  );
}
