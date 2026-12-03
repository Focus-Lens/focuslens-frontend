import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { useLandingLanguage } from "../../pages/landing/landingLanguage";
import "../../css/common/CommonUI.css";
import logo from "../../assets/logo.png";
import React from "react";

function pendingParentRegistration() {
  try {
    return JSON.parse(sessionStorage.getItem("pendingParentRegistration") || "null");
  } catch {
    return null;
  }
}

export function Button({ children, to, secondary = false, ...props }) {
  const className = secondary ? "button button-secondary" : "button";

  if (to) {
    return (
      <Link className={className} to={to}>
        {children}
      </Link>
    );
  }

  return (
    <button className={className} {...props}>
      {children}
    </button>
  );
}

export function Field({ label, className = "", ...props }) {
  const { t } = useLandingLanguage();
  return (
    <fieldset className={`field ${className}`}>
      <legend>{t(label)}</legend>
      <input dir={props.type === "email" ? "ltr" : undefined} {...props} />
    </fieldset>
  );
}

export function AuthLayout({
  children,
  hideFooter = false,
  headerVariant = "default",
}) {
  const { t } = useLandingLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const pendingRegistration = pendingParentRegistration();
  const parentName = [
    user?.firstName,
    pendingRegistration?.firstName,
    user?.displayName,
    user?.parentName,
    user?.name,
    user?.fullName?.split(/\s+/)[0],
    user?.email?.split("@")[0],
  ].find((value) => typeof value === "string" && value.trim())?.trim() || t("Account");
  const isOnboardingHeader =
    headerVariant === "onboarding" ||
    location.pathname === "/setup-intro" ||
    location.pathname.startsWith("/setup/") ||
    location.pathname === "/waiting-for-child";

  return (
    <div className="app-shell auth-shell">
      <header
        className={`auth-header ${
          isOnboardingHeader ? "auth-header-onboarding" : ""
        }`}
      >
        <Link className="brand" to="/">
          <img
            src={logo}
            alt="FocusLens Logo"
            className="auth-logo"
          />

          <span className="brand-name">FocusLens</span>
        </Link>

        {isOnboardingHeader ? (
          <Link
            to="/profile"
            className="onboarding-parent-profile"
            aria-label={`Open ${parentName}'s profile`}
          >
            <span className="onboarding-parent-avatar">
              {parentName[0]?.toUpperCase() ?? "A"}
            </span>

            <span>{parentName}</span>

            <ChevronDown size={14} strokeWidth={1.8} />
          </Link>
        ) : (
          <nav className="auth-nav">
            <Link className="sign-in-nav" to="/sign-in">
              {t("Sign in")}
            </Link>

            <Link className="register-nav" to="/register">
              {t("Register")}
            </Link>

            <button
              type="button"
              className="auth-menu-button"
              onClick={() => setMenuOpen((previous) => !previous)}
              aria-label={t(menuOpen ? "Close navigation menu" : "Open navigation menu")}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>

            {menuOpen && (
              <div className="auth-mobile-menu">
                <Link to="/sign-in" onClick={() => setMenuOpen(false)}>
                  {t("Sign in")}
                </Link>

                <Link to="/register" onClick={() => setMenuOpen(false)}>
                  {t("Register")}
                </Link>
              </div>
            )}
          </nav>
        )}
      </header>

      <main className="auth-main">{children}</main>

      {!hideFooter && (
        <footer className="auth-footer">
          <div className="auth-footer-left">
            <span className="trust-text">
              <span className="trust-icon">♧</span>
              {t("Student Trust & Agency Protocol Active")}
            </span>

            <span className="footer-dot">·</span>
            <span>FocusLens Parent Web v1.0</span>
          </div>

          <div className="auth-footer-right">
            <span>{t("Parent Coaching Guides")}</span>
            <span>{t("Privacy Commitment")}</span>
            <span>{t("Support & Feedback")}</span>
          </div>
        </footer>
      )}
    </div>
  );
}

export function ParentLayout({ children, step }) {
  const { t } = useLandingLanguage();
  const steps = [
    "Basic info",
    "Studies",
    "Context",
    "Goal",
    "Review",
    "Invite",
  ];

  const stepper = step ? (
    <div className="stepper">
      {steps.map((item, index) => (
        <div
          className={index + 1 <= step ? "step active" : "step"}
          key={item}
        >
          <b>{index + 1 < step ? "✓" : index + 1}</b>
          <span>{t(item)}</span>
        </div>
      ))}
    </div>
  ) : null;

  return (
    <div className="app-shell">
      {/* <header className="parent-header">
        <Link className="brand" to="/overview">
          FocusLens
        </Link>

        <nav>
          <NavLink to="/overview">Overview</NavLink>
          <NavLink to="/reports">Reports</NavLink>
          <NavLink to="/progress">Progress</NavLink>
          <NavLink to="/study-goals">Study Goals</NavLink>
          <NavLink to="/children">Children</NavLink>
        </nav>

        <NavLink className="person" to="/profile">
          {parent.hasChild && (
            <>
              <span className="avatar">{child.preferredName[0]}</span>
              {child.preferredName} · {child.grade}
            </>
          )}

          <span className="avatar parent-avatar">
            {parent.firstName[0]}
          </span>

          {parent.firstName}
        </NavLink>
      </header> */}

      <main className="parent-main">
        {React.cloneElement(children, {
          stepper,
        })}
      </main>

      {/* footer */}
    </div>
  );
}

export function Card({ title, eyebrow, children, stepper, className = "" }) {
  const { t } = useLandingLanguage();
  return (
    <section className={`page-card ${className}`.trim()}>
      {stepper}

      {eyebrow && <p className="eyebrow">{t(eyebrow)}</p>}

      {title && <h1>{t(title)}</h1>}

      {children}
    </section>
  );
}
