import { useLandingLanguage } from "../landing/landingLanguage";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  CalendarDays,
  CircleCheck,
  Clock3,
  Mail,
  Target,
  UserRound,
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
  hasLinkedChildrenWithoutActiveSelection,
  loadParentChildren,
} from "../../services/parentChildrenCache";
import { getStudentDisplayName } from "../../services/studentDisplayName";
import { getPendingInvitationForUser } from "../../services/pendingInvitationCache";
import { getStudyGoalView } from "../../services/studyGoalView";
import { mapParentStudyGoals } from "../../services/parentDashboard";
import { useAuth } from "../../context/useAuth";

import flagPending from "../../assets/flag1.jpg";
import flagEmpty from "../../assets/flag2.png";
import goalMountain from "../../assets/mount.png";
import weightImage from "../../assets/weight.png";
import calendarImage from "../../assets/calender.jpg";
import activeGoalIcon from "../../assets/arrow.jpg";

import "../../css/dashboard/StudyGoals.css";

function GoalDetails({ goal, showAcceptance = false }) {
  return (
    <div className="study-goal-details">
      <h3>Goal details</h3>

      <p>
        <span><CalendarDays size={14} /> Frequency</span>
        <b>{goal.frequency}</b>
      </p>

      <p>
        <span><Target size={14} /> Target</span>
        <b>{Math.round(goal.targetMinutes / 60)} hours</b>
      </p>

      <p>
        <span><CalendarDays size={14} /> Cycle</span>
        <b>{goal.cycle}</b>
      </p>

      <p>
        <span><UserRound size={14} /> Suggested by</span>
        <b>{goal.suggestedBy}</b>
      </p>

      {showAcceptance && (
        <p>
          <span><CircleCheck size={14} /> Acceptance</span>
          <b>Accepted by {goal.acceptedBy}</b>
        </p>
      )}
    </div>
  );
}

function StudyGoalsUnavailable({ childName }) {
  const isPending = Boolean(childName);
  const displayName = childName || "your child";

  return (
    <main className="study-goals-page study-goals-unavailable-page">
      <header className="study-goals-heading">
        <h1>Study Goals</h1>
        <p>
          {isPending
            ? `Track progress toward ${displayName}’s current study-time goal.`
            : "Track progress toward your child’s current study-time goal."}
        </p>
      </header>

      <section className="study-goals-unavailable-card" aria-labelledby="study-goals-unavailable-title">
        {isPending ? (
          <span className="study-goals-unavailable-icon" aria-hidden="true">
            <Mail size={25} strokeWidth={2} />
          </span>
        ) : (
          <img src={flagEmpty} alt="" />
        )}
        {isPending && <span className="study-goals-pending-badge">Invitation pending</span>}
        <h2 id="study-goals-unavailable-title">
          {isPending ? `Waiting for ${displayName} to accept` : "Add a child to see progress"}
        </h2>
        <p>
          {isPending
            ? `An invitation has been sent to ${displayName}. Study Goals will appear after the connection is approved and study activity begins.`
            : "Enter your child’s information and send an invitation. Progress will appear after the connection is approved and study activity begins."}
        </p>
        <Link to={isPending ? "/children" : "/choose-start"}>
          {isPending ? "Manage invitation" : "Add child information"}
        </Link>
        {isPending && <small className="study-goals-pending-note">You can resend or cancel the invitation from Children.</small>}
      </section>
    </main>
  );
}

export default function StudyGoals() {
  const { t } = useLandingLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const openCreateGoalOnEmpty = useRef(Boolean(location.state?.openCreateGoal));
  const [view, setView] = useState("empty");
  const [isLoading, setIsLoading] = useState(true);
  const [hours, setHours] = useState(5);
  const [dashboard, setDashboard] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [goalError, setGoalError] = useState("");
  const [isSubmittingGoal, setIsSubmittingGoal] = useState(false);
  const [isCancellingProposal, setIsCancellingProposal] = useState(false);
  const [childInfo, setChildInfo] = useState(() => findConnectedChild(getCachedParentChildren()));
  const [pendingChild, setPendingChild] = useState(
    () => findPendingChild(getCachedParentChildren()) || getPendingInvitationForUser(user?.email)
  );
  const { reloadKey: childSwitchReloadKey, isLoading: isChildSwitchLoading, isError: isChildSwitchError, finishLoading: finishChildSwitchLoading, failLoading: failChildSwitchLoading, retry: retryChildSwitchLoading } = useChildSwitchReload();

  useEffect(() => {
    let active = true;

    async function loadStudyGoals() {
      setLoadError("");
      try {
        const { children } = await loadParentChildren();
        if (!active) return;
        cacheParentChildren(children);
        const connectedChild = findConnectedChild(children);
        setChildInfo(connectedChild);
        setPendingChild(
          findPendingChild(children) || getPendingInvitationForUser(user?.email)
        );
        if (connectedChild?.studentId) {
          const goalsResponse = await api(
            `/api/parents/students/${connectedChild.studentId}/study-goals`,
          );
          if (!active) return;

          const nextDashboard = mapParentStudyGoals(goalsResponse);
          const activeGoal = nextDashboard?.currentStudyGoal;

          setDashboard(nextDashboard);
          const nextView = getStudyGoalView(nextDashboard);
          setView(nextView === "empty" && openCreateGoalOnEmpty.current ? "create" : nextView);
          openCreateGoalOnEmpty.current = false;
          setHours(activeGoal?.targetMinutes / 60 || 5);
        } else {
          if (!active) return;
          setDashboard(null);
          setView("empty");
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message || "We couldn’t load study goals. Please try again.");
          failChildSwitchLoading();
        }
      } finally {
        if (active) {
          setIsLoading(false);
          finishChildSwitchLoading();
        }
      }
    }

    loadStudyGoals();
    return () => { active = false; };
  }, [user?.email, childSwitchReloadKey, finishChildSwitchLoading, failChildSwitchLoading]);

  async function submitGoal(event) {
    event.preventDefault();
    if (!childInfo?.studentId) return;
    try {
      setGoalError("");
      setIsSubmittingGoal(true);
      await api(
        `/api/parents/students/${childInfo.studentId}/study-goal-proposals`,
        { method: "POST", body: { targetHours: Number(hours) } },
      );
      const goalsResponse = await api(
        `/api/parents/students/${childInfo.studentId}/study-goals`,
      );
      const nextDashboard = mapParentStudyGoals(goalsResponse);
      setDashboard(nextDashboard);
      setView(getStudyGoalView(nextDashboard));
    } catch (error) {
      setGoalError(error.message || "We couldn’t create the goal. Please try again.");
    } finally {
      setIsSubmittingGoal(false);
    }
  }

  async function cancelGoalProposal() {
    const proposalId = dashboard?.pendingStudyGoalProposal?.id;
    if (!proposalId || !childInfo?.studentId) return;
    try {
      setGoalError("");
      setIsCancellingProposal(true);
      await api(`/api/parents/study-goal-proposals/${proposalId}`, { method: "DELETE" });
      const goalsResponse = await api(`/api/parents/students/${childInfo.studentId}/study-goals`);
      const nextDashboard = mapParentStudyGoals(goalsResponse);
      setDashboard(nextDashboard);
      setView(getStudyGoalView(nextDashboard));
    } catch (error) {
      setGoalError(error.message || "We couldn’t cancel this study goal proposal.");
    } finally {
      setIsCancellingProposal(false);
    }
  }

  const displayName = getStudentDisplayName(childInfo);
  const pendingGoal = dashboard?.pendingStudyGoalProposal;
  const acceptedProposal = dashboard?.currentStudyGoalAcceptedProposal;
  const activeGoal = dashboard?.currentStudyGoal || acceptedProposal?.goal;
  const activeProgress = dashboard?.currentStudyGoalProgress;
  const goal = toDisplayGoal(
    view === "pending" ? pendingGoal?.goal : activeGoal,
    view === "pending" ? pendingGoal : acceptedProposal,
    activeProgress,
    displayName,
  );
  const percentage = Math.min(100, Math.round(goal?.completionPercentage || 0));
  const showChildDataEmptyPreview = new URLSearchParams(window.location.search).get("childDataState") === "empty";

  if (isChildSwitchLoading) {
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout><ChildSwitchLoading title="Study Goals" /></ParentLayout>
      </div>
    );
  }

  if (isChildSwitchError) {
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout><ChildSwitchError title="Study Goals" onRetry={retryChildSwitchLoading} /></ParentLayout>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout>
          <main className="overview-content overview-loading" aria-busy="true" aria-label="Loading study goals">
            <div className="overview-skeleton overview-skeleton-title" />
            <div className="overview-skeleton overview-skeleton-line" />
            <section className="overview-skeleton-card">
              <div className="overview-skeleton-row">
                <div className="overview-skeleton overview-skeleton-dot" />
                <div className="overview-skeleton overview-skeleton-label" />
                <div className="overview-skeleton overview-skeleton-pill" />
              </div>
              <div className="overview-skeleton overview-skeleton-text" />
              <div className="overview-skeleton overview-skeleton-box" />
              <div className="overview-skeleton overview-skeleton-button" />
            </section>
          </main>
        </ParentLayout>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout>
          <main className="study-goals-page">
            <header className="study-goals-heading">
              <h1>{t("Study Goals")}</h1>
            </header>
            <p role="alert">{loadError}</p>
          </main>
        </ParentLayout>
      </div>
    );
  }

  if (!childInfo) {
    if (hasLinkedChildrenWithoutActiveSelection(getCachedParentChildren())) {
      return <div className="study-goals-page-shell"><DashboardHeader activePage="study-goals" /><ParentLayout><ChildNoData title="Study Goals" heading="No active child selected" description="Choose one of your linked children from the child switcher to load their study goals." /></ParentLayout></div>;
    }
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout><StudyGoalsUnavailable childName={pendingChild?.firstName} /></ParentLayout>
      </div>
    );
  }

  if (view === "empty" || showChildDataEmptyPreview) {
    return (
      <div className="study-goals-page-shell">
        <DashboardHeader activePage="study-goals" />
        <ParentLayout><ChildNoData
          title="Study Goals"
          heading="No shared study goals yet"
          description="This child has not shared a study goal yet. New goal information will appear here; missing information is not a zero score."
        /></ParentLayout>
      </div>
    );
  }

  return (
    <div className="study-goals-page-shell">
      <DashboardHeader activePage="study-goals" />

      <ParentLayout>
        <main className={`study-goals-page ${view === "create" ? "study-goals-create-page" : ""}`}>
          <header className="study-goals-heading">
            <h1>{t("Study Goals")}</h1>

            <p>
              {view === "create"
                ? `Create a study-time goal for ${displayName} to review and accept.`
                : `Track progress toward ${displayName}’s current study-time goal.`}
            </p>
          </header>

          {view === "empty" && (
            <section className="goal-empty-state">
              <span className="state-label">No active goal</span>

              <div className="goal-empty-content">
                <img src={flagEmpty} alt="" />
                <h2>No study goal yet</h2>
                <p>
                  Create a study-time goal for {displayName} and send
                  it for acceptance.
                </p>

                <button onClick={() => setView("create")} type="button">
                  Create study goal
                </button>
              </div>
            </section>
          )}

          {view === "create" && (
            <section className="goal-form-card">
              <form onSubmit={submitGoal}>
                <h2>Set {displayName}’s weekly goal</h2>

                <p>
                  A new study-time goal is required at the start of each week.
                </p>

                <span className="goal-type">Weekly goal</span>

                <label className="goal-hours-label">
                  <span>Weekly study target</span>
                  <input
                    min="1"
                    onChange={(event) => setHours(event.target.value)}
                    type="number"
                    value={hours}
                  />
                  <small>Hours per week</small>
                </label>

                <input
                  className="goal-current-week"
                  aria-label="Goal period"
                  disabled
                  value="Current week · Set automatically"
                />

                <div className="goal-form-actions">
                  <button
                    onClick={() => setView("empty")}
                    type="button"
                  >
                    {t("Back")}
                  </button>

                  <button disabled={isSubmittingGoal} type="submit">
                    {isSubmittingGoal ? "Sending..." : "Add weekly goal"}
                  </button>
                </div>
                {goalError && <p className="goal-form-error" role="alert">{goalError}</p>}
              </form>
            </section>
          )}

          {view === "pending" && (
            <section className="goal-pending-state">
              <span className="state-label">Pending acceptance</span>

              <div className="goal-pending-header">
                <img src={flagPending} alt="" />

                <div>
                  <span className="pending-badge">● Pending</span>
                  <h2>Goal awaiting acceptance</h2>
                  <p>Waiting for {displayName} to accept this goal.</p>
                </div>
              </div>

              <GoalDetails goal={goal} />
              {goalError && <p className="goal-form-error" role="alert">{goalError}</p>}
              <button className="goal-cancel-proposal" disabled={isCancellingProposal} onClick={cancelGoalProposal} type="button">
                {isCancellingProposal ? "Cancelling…" : "Cancel proposal"}
              </button>

            </section>
          )}

          {view === "active" && (
            <>
              <section className="active-goal-card">
                <div className="active-goal-top">
                  <div className="active-goal-title">
                    <span className="active-goal-icon">
                      <img src={activeGoalIcon} alt="" />
                    </span>

                    <h2>Active Goal</h2>

                    <span className="on-track-badge">
                      ● {goal.hasProgress ? "On track" : "Accepted"}
                    </span>
                  </div>

                  {goal.hasProgress && (
                    <span className="days-remaining">
                      <Clock3 size={16} strokeWidth={1.8} />
                      {goal.daysRemaining} days remaining
                    </span>
                  )}
                </div>

                <div className="active-goal-body">
                  <div className="active-goal-progress">
                    {goal.hasProgress ? (
                      <>
                        <strong>{Math.round(goal.completedMinutes / 60)}</strong>
                        <span>of {Math.round(goal.targetMinutes / 60)} hours</span>
                        <b>{percentage}% completed</b>

                        <div className="active-progress-track">
                          <i style={{ width: `${percentage}%` }} />
                          <span style={{ left: `${percentage}%` }}>★</span>
                        </div>

                        <small>0 min</small>
                        <small>{Math.round(goal.targetMinutes / 60)} hours</small>
                      </>
                    ) : (
                      <p role="status">Progress details aren’t available yet.</p>
                    )}
                  </div>

                  <img
                    className="active-goal-visual"
                    src={goalMountain}
                    alt=""
                  />

                  <GoalDetails goal={goal} showAcceptance={Boolean(acceptedProposal)} />
                </div>
              </section>

              <div className="study-goals-grid">
                <section className="study-goals-card weekly-progress-card">
                  <div className="study-goals-card-title">
                    <img src={calendarImage} alt="" />
                    <div>
                      <h2>This week</h2>
                      <p>Study time by day</p>
                    </div>
                  </div>

                  <div className="weekly-bars">
                    {goal.dailyProgress.length > 0 ? goal.dailyProgress.map((item) => (
                      <div className="weekly-day" key={item.day}>
                        <small>{item.day}</small>
                        <b>
                          {item.minutes ? `${item.minutes} min` : "No session"}
                        </b>

                        <i
                          className={!item.minutes ? "empty" : ""}
                          style={{
                            height: item.minutes
                              ? `${Math.max(42, item.minutes * 1.2)}px`
                              : "76px",
                          }}
                        />
                      </div>
                    )) : (
                      <p role="status">Daily study time isn’t available yet.</p>
                    )}
                  </div>
                </section>

                <section className="study-goals-card goal-insight-card">
                  <img src={weightImage} alt="" />
                  <h2>Study time and focus quality are different</h2>
                  <p>
                    Completing a time goal does not automatically mean that
                    focus quality was high.
                  </p>
                  <Link to="/progress">View focus progress →</Link>
                </section>
              </div>
            </>
          )}
        </main>
      </ParentLayout>
    </div>
  );
}

function toDisplayGoal(goal, proposal, progress, childName) {
  if (!goal) return null;
  const startsOn = progress?.startsOn || goal.startDate;
  const endsOn = progress?.endsOn || goal.endDate;
  const cycle = startsOn && endsOn
    ? `${formatDate(startsOn)} – ${formatDate(endsOn)}`
    : startsOn
      ? `Starts ${formatDate(startsOn)}`
      : "Current cycle";
  const dailyProgress = progress?.days?.map((day) => ({
    day: new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" }),
    minutes: day.actualStudyMinutes || 0,
  })) || [];
  return {
    frequency: goal.period,
    targetMinutes: goal.targetMinutes,
    hasProgress: Boolean(progress),
    completedMinutes: progress?.completedMinutes || 0,
    completionPercentage: progress?.completionPercentage || 0,
    cycle,
    daysRemaining: progress?.daysRemaining ?? 0,
    suggestedBy: proposal?.suggestedByParentName || "your parent",
    acceptedBy: childName,
    dailyProgress,
  };
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}
