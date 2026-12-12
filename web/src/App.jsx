import { useEffect, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Tools from "./components/Tools";
import Download from "./components/Download";
import Security from "./components/Security";
import Faq from "./components/Faq";
import Support from "./components/Support";
import Footer from "./components/Footer";
import ToolPage from "./pages/ToolPage";
import AdminPage from "./pages/AdminPage";
import BillingPage from "./pages/BillingPage";
import { applyRelease, SITE } from "./utils/constants";
import { api } from "./utils/api";

function pathRoute() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/admin") return { name: "admin" };
  if (path === "/langganan") return { name: "billing" };
  if (path.startsWith("/tools/")) {
    return { name: "tool", slug: decodeURIComponent(path.split("/")[2] ?? "") };
  }
  return null;
}

function parseRoute() {
  const raw = window.location.hash.replace(/^#/, "");
  if (raw === "/admin" || raw.startsWith("/admin/")) {
    return { name: "admin" };
  }
  if (raw === "/langganan" || raw.startsWith("/langganan/")) {
    return { name: "billing" };
  }
  if (raw.startsWith("/tools/")) {
    return { name: "tool", slug: decodeURIComponent(raw.split("/")[2] ?? "") };
  }
  if (!raw) {
    const byPath = pathRoute();
    if (byPath) return byPath;
  }
  return { name: "home", anchor: raw };
}

function scrollToAnchor(anchor) {
  if (!anchor || anchor.startsWith("/")) return;
  const target = document.getElementById(decodeURIComponent(anchor));
  if (!target) return;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  target.scrollIntoView({ block: "start" });
  root.style.scrollBehavior = previous;
}

export default function App() {
  const [route, setRoute] = useState(parseRoute);
  const [_, bump] = useState(0);

  useEffect(() => {
    const onHashChange = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Refresh the release info from the backend so the download button always
  // points at the currently published APK URL.
  useEffect(() => {
    let active = true;
    api
      .latestRelease()
      .then((manifest) => {
        if (!active) return;
        applyRelease(manifest);
        bump((n) => n + 1);
      })
      .catch(() => {
        /* static release.json remains the fallback */
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (route.name === "home" && window.location.pathname !== "/" && !window.location.hash) {
      window.history.replaceState(null, "", "/");
    }
    if (route.name !== "home") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    if (!route.anchor) return;
    const timer = window.setTimeout(() => scrollToAnchor(route.anchor), 60);
    return () => window.clearTimeout(timer);
  }, [route]);

  if (route.name === "tool") {
    return <ToolPage slug={route.slug} />;
  }

  if (route.name === "admin") {
    return <AdminPage />;
  }

  if (route.name === "billing") {
    return <BillingPage />;
  }

  void SITE;

  return (
    <div className="min-h-screen">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:border-2 focus:border-ink focus:bg-paper focus:px-4 focus:py-2.5 focus:font-display focus:text-sm focus:font-semibold focus:text-ink focus:shadow-soft"
      >
        Lewati ke konten
      </a>
      <Header />
      <main id="konten" tabIndex={-1}>
        <Hero />
        <Tools />
        <Download />
        <Security />
        <Faq />
        <Support />
      </main>
      <Footer />
    </div>
  );
}
