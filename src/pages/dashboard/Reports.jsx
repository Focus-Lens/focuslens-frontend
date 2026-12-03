import { useLandingLanguage } from "../landing/landingLanguage";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileText,
  Pause,
  ArrowUpRight,
  ArrowDownRight,
  Check,
} from "lucide-react";

import { ParentLayout } from "../../components/ui/CommonUI";
import DashboardHeader from "../../components/ui/DashboardHeader";
import ChildSwitchLoading from "../../components/ui/ChildSwitchLoading";
import ChildSwitchError, { ChildNoData } from "../../components/ui/ChildSwitchError";
import useChildSwitchReload from "../../services/useChildSwitchReload";
import { api } from "../../services/api";
import {
  cacheParentChildren,
  findConnectedChild,
  findPendingChild,
  getCachedParentChildren,
  loadParentChildren,
  hasLinkedChildrenWithoutActiveSelection,
} from "../../services/parentChildrenCache";
import { getPendingInvitationForUser } from "../../services/pendingInvitationCache";
import { useAuth } from "../../context/useAuth";
import seclock from "../../assets/seclock.png";
import people from "../../assets/people.png";



import "../../css/dashboard/Reports.css";

export default function Reports() {
  const { t } = useLandingLanguage();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [subjectFilter, setSubjectFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [childInfo, setChildInfo] = useState(() => findConnectedChild(getCachedParentChildren()));
  const [pendingChild, setPendingChild] = useState(
    () => findPendingChild(getCachedParentChildren()) || getPendingInvitationForUser(user?.email)
  );
  const [sessions, setSessions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const showChildDataEmptyPreview = new URLSearchParams(window.location.search).get("childDataState") === "empty";
  const sessionsPerPage = 4;
  const { reloadKey: childSwitchReloadKey, isLoading: isChildSwitchLoading, isError: isChildSwitchError, finishLoading: finishChildSwitchLoading, failLoading: failChildSwitchLoading, retry: retryChildSwitchLoading } = useChildSwitchReload();

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) => {
      const matchesSubject =
        subjectFilter === "all" ||
        session.subject === subjectFilter;

      const matchesStatus =
        statusFilter === "all" ||
        session.status === statusFilter;

      return matchesSubject && matchesStatus;
    });
  }, [sessions, subjectFilter, statusFilter]);

  const subjects = [
    "all",
    ...new Set(
      sessions.map((session) => session.subject)
    ),
  ];

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSessions.length / sessionsPerPage)
  );

  const paginatedSessions = useMemo(() => {
    const startIndex = (currentPage - 1) * sessionsPerPage;
    return filteredSessions.slice(startIndex, startIndex + sessionsPerPage);
  }, [currentPage, filteredSessions]);

  const firstSessionNumber = filteredSessions.length
    ? (currentPage - 1) * sessionsPerPage + 1
    : 0;
  const lastSessionNumber = Math.min(
    currentPage * sessionsPerPage,
    filteredSessions.length
  );

  useEffect(() => {
    let active = true;
    loadParentChildren()
      .then(async ({ children }) => {
        if (!active) return;
        cacheParentChildren(children);
        const connectedChild = findConnectedChild(children);
        setChildInfo(connectedChild);
        setPendingChild(
          findPendingChild(children) || getPendingInvitationForUser(user?.email)
        );
        if (connectedChild?.studentId) {
          const history = await api(
            `/api/reports/sessions?studentId=${encodeURIComponent(connectedChild.studentId)}&page=1&pageSize=100`,
          );
          if (active) {
            setSessions((history?.items || []).map(mapSession));
          }
        } else if (active) {
          setSessions([]);
        }
      })
      .catch(() => {
        if (active) failChildSwitchLoading();
      })
      .finally(() => {
        if (!active) return;
        // A dashboard endpoint may be unavailable or privacy-restricted; once
        // the request settles, render the appropriate empty state.
        setIsLoading(false);
        finishChildSwitchLoading();
      });
    return () => { active = false; };
  }, [user?.email, childSwitchReloadKey, finishChildSwitchLoading, failChildSwitchLoading]);

  if (isChildSwitchLoading) {
    return (
      <div className="reports-page-shell">
        <DashboardHeader activePage="reports" />
        <ParentLayout><ChildSwitchLoading title="Reports" /></ParentLayout>
      </div>
    );
  }

  if (isChildSwitchError) {
    return (
      <div className="reports-page-shell">
        <DashboardHeader activePage="reports" />
        <ParentLayout><ChildSwitchError title="Reports" onRetry={retryChildSwitchLoading} /></ParentLayout>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="reports-page-shell">
        <DashboardHeader activePage="reports" />
        <ParentLayout>
          <main className="reports-page reports-loading" aria-busy="true" aria-label="Loading reports">
            <div className="reports-loading-heading">
              <div className="reports-skeleton reports-skeleton-eyebrow" />
              <div className="reports-skeleton reports-skeleton-title" />
              <div className="reports-skeleton reports-skeleton-subtitle" />
            </div>
            <section className="reports-card reports-loading-card">
              <div className="reports-loading-card-heading">
                <div>
                  <div className="reports-skeleton reports-skeleton-card-title" />
                  <div className="reports-skeleton reports-skeleton-card-subtitle" />
                </div>
                <div className="reports-loading-filters">
                  <div className="reports-skeleton reports-skeleton-filter" />
                  <div className="reports-skeleton reports-skeleton-filter" />
                </div>
              </div>
              <div className="reports-loading-rows">
                {[0, 1, 2, 3].map((row) => (
                  <div className="reports-loading-row" key={row}>
                    <div className="reports-skeleton reports-skeleton-subject" />
                    <div className="reports-skeleton reports-skeleton-cell" />
                    <div className="reports-skeleton reports-skeleton-cell" />
                    <div className="reports-skeleton reports-skeleton-cell" />
                    <div className="reports-skeleton reports-skeleton-cell" />
                  </div>
                ))}
              </div>
            </section>
          </main>
        </ParentLayout>
      </div>
    );
  }

  if (!childInfo) {
    if (hasLinkedChildrenWithoutActiveSelection(getCachedParentChildren())) {
      return <div className="reports-page-shell"><DashboardHeader activePage="reports" /><ParentLayout><ChildNoData title="Reports" heading="No active child selected" description="Choose one of your linked children from the child switcher to load their reports." /></ParentLayout></div>;
    }
    return (
      <div className="reports-page-shell">
        <DashboardHeader activePage="reports" />
        <ParentLayout>
          <ReportsUnavailable
            childName={pendingChild?.firstName}
            onAction={() => navigate(pendingChild ? "/waiting-for-child" : "/choose-start")}
          />
        </ParentLayout>
      </div>
    );
  }

  if (sessions.length === 0 || showChildDataEmptyPreview) {
    return (
      <div className="reports-page-shell">
        <DashboardHeader activePage="reports" />
        <ParentLayout><ChildNoData
          title="Reports"
          heading="No shared reports yet"
          description="This child has not shared study sessions yet. New reports will appear here; missing information is not a zero score."
        /></ParentLayout>
      </div>
    );
  }

  return (
    <div className="reports-page-shell">
      <DashboardHeader activePage="reports" />

      <ParentLayout>
        <main className="reports-page">

          {/* =========================
              PAGE HEADER
          ========================= */}

          <header className="reports-heading">

           

            <div className="reports-title-group">
              <ReportsHeadingIcon />
              <div className="reports-title-content">
                <span className="reports-eyebrow">✣ PARENT LEARNING VIEW</span>
                <h1>{t("Reports")}</h1>
                <p>Completed sessions shared by {childInfo.firstName || "your child"}.</p>
              </div>
            </div>

            <button
              className="reports-date-button"
              type="button"
            >
              <CalendarDays
                size={16}
                strokeWidth={1.7}
              />

              <span>
                Sep 1 – Sep 8, 2026
              </span>
            </button>

          </header>


          {/* =========================
              REPORTS CARD
          ========================= */}

          <section className="reports-card">

            {/* CARD HEADER */}

            <div className="reports-card-heading">

              <div>
                <h2>Session history</h2>

                <p>
                  {filteredSessions.length} sessions in this view
                </p>
              </div>


              <div className="reports-filters">

                {/* SUBJECT FILTER */}

                <label className="reports-select">

                  <select
                    value={subjectFilter}
                    onChange={(event) => {
                      setSubjectFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    {subjects.map((subject) => (
                      <option
                        key={subject}
                        value={subject}
                      >
                        {subject === "all"
                          ? "All subjects"
                          : subject}
                      </option>
                    ))}
                  </select>

                  <ChevronDown
                    size={15}
                    strokeWidth={1.7}
                  />

                </label>


                {/* STATUS FILTER */}

                <label className="reports-select">

                  <select
                    value={statusFilter}
                    onChange={(event) => {
                      setStatusFilter(event.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="all">
                      All statuses
                    </option>

                    <option value="completed">
                      Completed
                    </option>

                    <option value="paused">
                      Paused
                    </option>
                  </select>

                  <ChevronDown
                    size={15}
                    strokeWidth={1.7}
                  />

                </label>

              </div>

            </div>


            {/* =========================
                TABLE
            ========================= */}

            <div className="reports-table-wrap">

              <table className="reports-table">

                <thead>

                  <tr>
                    <th>Date &amp; subject</th>
                    <th>Duration</th>
                    <th>Format</th>
                    <th>Status</th>
                    <th>Focus quality</th>
                    <th />
                  </tr>

                </thead>


                <tbody>

                  {paginatedSessions.map((session) => (

                    <tr key={session.id}>

                      {/* SUBJECT */}

                      <td>

                        <div className="reports-subject">

                          <span>
                            {session.subjectCode}
                          </span>

                          <div>
                            <b>
                              {session.subject}
                            </b>

                            <small>
                              {session.sessionType ? `${session.date} · ${session.sessionType}` : session.date}
                            </small>
                          </div>

                        </div>

                      </td>


                      {/* DURATION */}

                      <td>

                        <span className="reports-duration">

                          <Clock3
                            size={16}
                            strokeWidth={1.7}
                          />

                          {session.durationMinutes} min

                        </span>

                      </td>


                      {/* FORMAT */}

                      <td>
                        {session.format}
                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={
                            session.status === "completed"
                              ? "reports-status completed"
                              : "reports-status paused"
                          }
                        >

                          {session.status === "completed" ? (
                            <>
                              <Check
                                size={13}
                                strokeWidth={2.2}
                              />

                              Completed
                            </>
                          ) : (
                            <>
                              <Pause
                                size={11}
                                strokeWidth={2.2}
                              />

                              Paused
                            </>
                          )}

                        </span>

                      </td>


                      {/* FOCUS */}

                      <td>

                        <span
                          className={`reports-trend${session.focusTrend ? ` ${session.focusTrend}` : " not-evaluated"}`}
                        >

                          {session.focusTrend === "improving" ? (
                            <>
                              <ArrowUpRight
                                size={15}
                                strokeWidth={2}
                              />

                              Improving
                            </>
                          ) : session.focusTrend === "declining" ? (
                            <>
                              <ArrowDownRight size={15} strokeWidth={2} />
                              Declining
                            </>
                          ) : session.focusTrend === "stable" ? (
                            <>
                              <span className="stable-line">—</span>
                              Stable
                            </>
                          ) : (
                            "Not evaluated"
                          )}

                        </span>

                      </td>


                      {/* DETAILS */}

                      <td>

                        <button
                          className="reports-details-button"
                          type="button"
                          onClick={() =>
                            navigate(
                              `/reports/session/${session.id}`
                            )
                          }
                        >

                          View details

                          <ChevronRight
                            size={15}
                            strokeWidth={1.8}
                          />

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>


            {/* EMPTY */}

            {filteredSessions.length === 0 && (
              <div className="reports-empty">
                No sessions match the selected filters.
              </div>
            )}


            {/* =========================
                PAGINATION
            ========================= */}

            <footer className="reports-pagination">

              <span>
                Showing {firstSessionNumber}–{lastSessionNumber} of {filteredSessions.length} sessions
              </span>

              <div>

                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                >
                  <ChevronLeft size={15} />
                  {t("Previous")}
                </button>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      className={page === currentPage ? "active" : ""}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                >
                  {t("Next")}
                  <ChevronRight size={15} />
                </button>

              </div>

            </footer>

          </section>


        </main>
      </ParentLayout>

    </div>
  );
}

function mapSession(session) {
  const subject = session.subject || "Study session";
  return {
    id: session.sessionId,
    subject,
    subjectCode: subject.slice(0, 2).toUpperCase(),
    date: new Date(session.startedAtUtc).toLocaleString(),
    durationMinutes: session.actualDurationMinutes || 0,
    format: session.mode || "Study session",
    sessionType: session.sessionType || "",
    status: String(session.status || "").toLowerCase(),
    focusTrend: String(session.withinSessionFocusTrend ?? session.focusTrend ?? "").toLowerCase() || null,
  };
}

function ReportsUnavailable({ childName, onAction }) {
  const { t } = useLandingLanguage();
  const isPending = Boolean(childName);

  return (
    <main className="reports-page reports-unavailable-page">
      <header className="reports-heading">
        <div className="reports-title-group">
          <ReportsHeadingIcon />
          <div className="reports-title-content">
            <span className="reports-eyebrow">✣ Parent learning view</span>
            <h1>{t("Reports")}</h1>
            <p>
              {isPending
                ? `Reports will appear after ${childName} confirms the connection.`
                : "Connect with your child to view shared study reports."}
            </p>
          </div>
        </div>
      </header>
      <section className="reports-unavailable-card" aria-labelledby="reports-unavailable-title">
        <div className="reports-unavailable-icon">
          {isPending ? (
            <img src={seclock} alt="Waiting" />
          ) : (
            <img src={people} alt="" />
          )}
        </div>
        <h2 id="reports-unavailable-title">
          {isPending ? `Waiting for ${childName} to confirm` : "No child connected"}
        </h2>
        <p>
          {isPending
            ? `Reports will appear after ${childName} accepts your connection request and chooses what to share.`
            : "Connect with your child to view shared sessions, focus trends, and learning progress."}
        </p>
        {isPending && <span className="reports-pending-badge">● Connection pending</span>}
        <button type="button" onClick={onAction}>
          {isPending ? "Manage invitation" : "Connect with your child"}
        </button>
      </section>
    </main>
  );
}

function ReportsHeadingIcon() {
  return (
    <span className="reports-heading-icon" aria-hidden="true">
      <FileText size={31} strokeWidth={2.2} />
    </span>
  );
}
