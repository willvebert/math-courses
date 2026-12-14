/**
 * Vebert Does Math — Canonical Site Configuration (`site-config.js`)
 * Shared across the Root Course Hub (`index.html`) and every mounted Course Cartridge.
 */
window.SiteConfig = {
  siteName: "Vebert Does Math",
  tagline: "High school math, built for independent study.",
  homeUrl: "../../index.html",
  practiceSiteUrl: "https://practice.vebertdoesmath.com",
  mentorLabel: "Tutor",
  authMode: "required",
  defaultTheme: "light",
  footerHtml: "Signed-in progress syncs across devices with your Vebert Does Math account.",
  courses: [
    {
      id: "algebra1",
      subject: "math",
      category: "High School Math",
      title: "Algebra 1",
      subtitle: "Linear models, systems, functions, quadratics, radicals & data",
      path: "./courses/algebra1/index.html",
      drillPath: "./courses/algebra1/drill.html",
      syncPrefix: "A1",
      unitCount: 9,
      skillCount: 50,
      estimatedWeeks: 30,
      prereqCourseId: null,
      status: "live"
    }
  ]
};
