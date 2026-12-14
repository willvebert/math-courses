/**
 * Vebert Does Math — Canonical Site Configuration (`site-config.js`)
 * Shared across the Root Course Hub (`index.html`) and every mounted Course Cartridge.
 */
window.SiteConfig = {
  siteName: "Vebert Does Math",
  tagline: "High school math, built for independent study.",
  homeUrl: "/",
  practiceSiteUrl: "https://practice.vebertdoesmath.com",
  mentorLabel: "Tutor",
  authMode: "required",
  defaultTheme: "light",
  footerHtml: "Signed-in progress syncs across devices with your Vebert Does Math account.",
  courses: [
    {
      id: "act-math",
      subject: "test-prep",
      category: "Test Prep",
      title: "ACT Math Skills",
      subtitle: "Enhanced ACT 45-Q/50-min strategies, word problems, algebra, functions, geometry, trig & Desmos mastery",
      path: "/courses/act-math/",
      drillPath: "/courses/act-math/drill.html",
      syncPrefix: "ACTM",
      unitCount: 11,
      skillCount: 62,
      estimatedWeeks: 10,
      prereqCourseId: null,
      status: "live"
    },
    {
      id: "sat-math",
      subject: "test-prep",
      category: "Test Prep",
      title: "Digital SAT Math",
      subtitle: "Bluebook Desmos hacks, word-problem deconstruction, SPR rules & CB-style practice",
      path: "/courses/sat-math/",
      drillPath: "/courses/sat-math/drill.html",
      syncPrefix: "SATM",
      unitCount: 10,
      skillCount: 56,
      estimatedWeeks: 10,
      prereqCourseId: null,
      status: "live"
    }
  ]
};
