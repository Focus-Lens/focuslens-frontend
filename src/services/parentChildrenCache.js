import { api } from "./api";

const cacheKey = "focusLensOverviewChildren";
const activeChildKey = "focusLensActiveParentChildId";
let parentChildrenRequest = null;

export function getActiveParentChildId() {
  try {
    return sessionStorage.getItem(activeChildKey) || "";
  } catch {
    return "";
  }
}

export function setActiveParentChild(studentId) {
  try {
    const nextId = studentId ? String(studentId) : "";
    if (nextId === getActiveParentChildId()) return;
    if (nextId) sessionStorage.setItem(activeChildKey, nextId);
    else sessionStorage.removeItem(activeChildKey);
    window.dispatchEvent(new Event("focuslens:active-child-changed"));
  } catch {
    // Keep the current page usable if browser storage is unavailable.
  }
}

// The API's activeChildId is authoritative. The session cache is only a mirror
// used to coordinate already-mounted dashboard widgets after that response.
export function loadParentChildren() {
  if (!parentChildrenRequest) {
    parentChildrenRequest = Promise.all([
      api("/api/parents/me"),
      api("/api/access/students"),
      api("/api/parents/overview/children"),
    ]).then(([parent, students, overview]) => {
      const overviewChildren = Array.isArray(overview) ? overview : [];
      const studentRows = Array.isArray(students) ? students : [];
      const connected = studentRows.map((student) => {
        const relation = overviewChildren.find((item) => String(item.studentId || "") === String(student.id));
        return {
          ...(relation || {}),
          ...student,
          id: relation?.id || student.id,
          studentId: student.id,
          type: "ActiveChild",
          status: relation?.status || "Active",
          preferredName: student.preferredName || student.displayName || null,
        };
      });
      const pending = overviewChildren.filter((item) => item.type !== "ActiveChild");
      const children = [...connected, ...pending];
      setActiveParentChild(parent?.activeChildId || "");
      cacheParentChildren(children);
      return { parent, students: studentRows, children, activeChildId: parent?.activeChildId || "" };
    }).finally(() => { parentChildrenRequest = null; });
  }
  return parentChildrenRequest;
}

function currentParentEmail() {
  try {
    return JSON.parse(sessionStorage.getItem("focusLensUser"))?.email?.toLowerCase() || "";
  } catch {
    return "";
  }
}

export function getCachedParentChildren() {
  try {
    const cached = sessionStorage.getItem(cacheKey);
    const parsed = cached ? JSON.parse(cached) : null;
    // Never reuse another parent's children list after switching accounts.
    if (!parsed || !Array.isArray(parsed.children)) return null;
    if (parsed.parentEmail !== currentParentEmail()) return null;
    return parsed.children;
  } catch {
    return null;
  }
}

export function cacheParentChildren(children) {
  const previousChildren = getCachedParentChildren() || [];
  const preferredNames = new Map(
    previousChildren
      .filter((child) => child.studentId && child.preferredName)
      .map((child) => [child.studentId, child.preferredName]),
  );
  const nextChildren = Array.isArray(children)
    ? children.map((child) => ({
        ...child,
        preferredName: child.preferredName || preferredNames.get(child.studentId),
      }))
    : [];

  sessionStorage.setItem(cacheKey, JSON.stringify({
    parentEmail: currentParentEmail(),
    children: nextChildren,
  }));
}

export function cacheStudentPreferredName(studentId, preferredName) {
  if (!studentId || !preferredName?.trim()) return;
  const children = getCachedParentChildren();
  if (!children) return;
  cacheParentChildren(children.map((child) =>
    child.studentId === studentId
      ? { ...child, preferredName: preferredName.trim() }
      : child,
  ));
}

function parentChildStatuses(child) {
  return [
    child?.connectionStatus,
    child?.relationshipStatus,
    child?.parentConnectionStatus,
    child?.accessStatus,
    child?.invitationStatus,
    child?.childSetupInvitationStatus,
    child?.status,
    child?.relationship?.status,
    child?.connection?.status,
    child?.access?.status,
  ]
    .filter((value) => typeof value === "string")
    .map((value) => value.toLowerCase().replace(/[^a-z]/g, ""));
}

export function isPausedParentChild(child) {
  return Boolean(
    child?.isPaused ||
    child?.isConnectionPaused ||
    child?.pausedAtUtc ||
    parentChildStatuses(child).some((status) => status.includes("paused") || status.includes("suspended")),
  );
}

export function isPendingParentChild(child) {
  const statuses = parentChildStatuses(child);
  return Boolean(
    (!child?.studentId && child?.type === "ChildSetup" && child?.childSetupInvitationStatus === "Pending") ||
    statuses.some((status) =>
      status.includes("pending") || status.includes("awaitingchildapproval") || status.includes("awaitingapproval")
    ),
  );
}

export function isConnectedParentChild(child) {
  return Boolean(child?.studentId) && !isPausedParentChild(child) && !isPendingParentChild(child);
}

export function findConnectedChild(children) {
  const activeStudentId = getActiveParentChildId();
  if (!activeStudentId) return null;
  return children?.find((item) => isConnectedParentChild(item) && String(item.studentId) === activeStudentId) || null;
}

export function hasLinkedChildrenWithoutActiveSelection(children) {
  return !getActiveParentChildId() && Boolean(children?.some(isConnectedParentChild));
}

export function findPendingChild(children) {
  return (
    children?.find(
      (item) =>
        !item.studentId &&
        item.type === "ChildSetup" &&
        item.childSetupInvitationStatus === "Pending"
    ) || null
  );
}
