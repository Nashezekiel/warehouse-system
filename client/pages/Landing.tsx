import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Activity, CheckCircle2, Lock, Users } from "lucide-react";
import AuthPanel from "@/components/auth/AuthPanel";

const systemFeatures = [
  {
    icon: Activity,
    title: "Goods Receiving (Stock In)",
    description: "Register inbound deliveries, validate paperwork, and post quantities into the warehouse ledger.",
  },
  {
    icon: Users,
    title: "Goods Issuing (Stock Out)",
    description: "Authorize dispatches, reconcile pick tickets, and capture proof-of-issue records.",
  },
  {
    icon: Lock,
    title: "Inventory Tracking",
    description: "Monitor SKU balances, locations, and adjustments with complete audit history.",
  },
  {
    icon: CheckCircle2,
    title: "Report Generation",
    description: "Produce accurate stock, movement, and reconciliation reports for decision makers.",
  },
];

const heroPills = ["Goods Visibility", "Audit Ready", "FastAPI Secured"];

const heroImages = [
  "/download (3).jpeg",
  "/download (4).jpeg",
  "/download (5).jpeg",
];

const faqs = [
  {
    question: "Do I need credentials to view the dashboard?",
    answer:
      "Yes. Use the provided case-study credentials or your assigned examiner account. Unauthorized users should not proceed past the login screen.",
  },
  {
    question: "Does the system support MFA?",
    answer:
      "The authentication workflow is MFA-ready. If the backend flags your user for MFA, you will be prompted for the code during login.",
  },
  {
    question: "What happens after I log in?",
    answer:
      "Successful authentication redirects you to the Warehouse Information System dashboard where inbound, outbound, inventory, and report modules are available.",
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white scroll-smooth">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(8,145,178,0.18),_transparent_70%)]" />
      <div className="absolute inset-y-0 right-0 -z-10 w-1/2 bg-gradient-to-b from-primary/10 via-transparent to-emerald-500/20 blur-[180px]" />

      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-slate-900/70 px-6 py-4 shadow-lg shadow-slate-950/10 backdrop-blur-xl lg:px-16">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 text-sm text-slate-300">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-white shadow-lg shadow-primary/30">
              WH
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.35em] text-primary/70">Warehouse Information System</p>
              <p className="text-lg font-semibold text-white">DABOL Nigeria Limited</p>
            </div>
          </div>
          <nav className="hidden items-center gap-5 text-[11px] uppercase tracking-[0.3em] md:flex">
            <a className="hover:text-white" href="#hero">
              Home
            </a>
            <a className="hover:text-white" href="#intro">
              About
            </a>
            <a className="hover:text-white" href="#features">
              Core Features
            </a>
            <a className="hover:text-white" href="#faq">
              FAQ
            </a>
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link to="/dashboard">
              <Button variant="ghost" className="text-white hover:text-primary">
                Preview
              </Button>
            </Link>
            <Link to="/login">
              <Button className="bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:bg-primary/80">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="snap-y snap-mandatory pt-24 lg:pt-28">
        <section id="hero" className="flex min-h-screen snap-start flex-col px-6 py-12 lg:px-16">
          <div className="mx-auto grid h-full w-full max-w-6xl flex-1 gap-10 lg:grid-cols-2">
            <div className="flex flex-col justify-center gap-8 animate-fade-up" style={{ animationDelay: "0.1s" }}>
              <div className="space-y-4">
                <p className="text-xs uppercase tracking-[0.6em] text-primary">Warehouse Information System</p>
                <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  A Case Study of DABOL Nigeria Limited
                </h1>
                <p className="text-lg text-slate-300">
                  A corporate-ready authentication entry point highlighting what the Warehouse Information System is, who it serves,
                  and how examiners access the dashboard.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.4em] text-slate-300" style={{ animationDelay: "0.2s" }}>
                {heroPills.map((pill) => (
                  <span key={pill} className="rounded-full border border-white/15 px-4 py-1">
                    {pill}
                  </span>
                ))}
              </div>
              <div className="hidden gap-3 text-sm text-slate-400 md:flex">
                <p>Scroll to explore the case-study narrative ↓</p>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <div className="relative grid w-full max-w-xl grid-cols-2 gap-4 animate-float">
                {heroImages.map((src, index) => (
                  <div
                    key={src}
                    className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-xl shadow-slate-900/40 transition duration-500 hover:-translate-y-1 ${
                      index === 2 ? "col-span-2" : ""
                    }`}
                  >
                    <img
                      src={src}
                      alt="Warehouse operations"
                      className="h-48 w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="cta" className="flex min-h-screen snap-start flex-col px-6 py-12 lg:px-16">
          <div className="mx-auto grid h-full w-full max-w-6xl flex-1 gap-10 lg:grid-cols-[1fr_1fr]">
            <div className="flex flex-col justify-center space-y-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
              <h2 className="text-3xl font-semibold text-white">Authenticate to access the dashboard</h2>
              <p className="text-base text-slate-300">
                Access is restricted to authorized warehouse personnel. Use the secure login module to continue into the operational
                dashboard and interact with the DABOL Nigeria Limited dataset.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/login">
                  <Button size="lg" className="bg-primary px-8 text-primary-foreground shadow-lg shadow-primary/30 hover:bg-primary/80">
                    Login to Dashboard
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="ghost" className="text-white hover:text-primary">
                    Preview Dashboard
                  </Button>
                </Link>
              </div>
              <div className="grid gap-4 text-xs text-slate-400 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">Who should login?</p>
                  <p className="mt-2">Examiner, warehouse manager, or authorized stakeholder.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold text-white">Why?</p>
                  <p className="mt-2">To demonstrate secure access, MFA flow, and dashboard navigation.</p>
                </div>
              </div>
            </div>
            <div className="flex items-center animate-fade-up" style={{ animationDelay: "0.2s" }}>
              <div className="w-full rounded-[32px] border border-white/10 bg-slate-900/70 p-6 shadow-2xl shadow-primary/20">
                <AuthPanel showHeader={false} />
              </div>
            </div>
          </div>
        </section>

        <section id="intro" className="flex min-h-screen snap-start flex-col px-6 py-12 lg:px-16">
          <div className="mx-auto flex h-full w-full max-w-5xl flex-col justify-center gap-8 animate-fade-up">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.5em] text-primary">System description</p>
              <h2 className="text-3xl font-semibold text-white">What the system does</h2>
            </div>
            <p className="text-lg text-slate-200">
              This system is designed to manage warehouse inventory, record goods received and issued, and generate accurate stock
              reports. It eliminates manual spreadsheets by centralizing inbound/outbound transactions and surfacing reliable numbers
              for Nigerian warehouse examiners.
            </p>
            <div className="grid gap-6 rounded-[32px] border border-white/10 bg-white/5 p-6 text-sm text-slate-200 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-primary">Inventory</p>
                <p className="mt-3 text-slate-300">Real-time balances, bin visibility, and adjustment trails.</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-primary">Goods Flow</p>
                <p className="mt-3 text-slate-300">Every receipt and issue is timestamped with approval metadata.</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.4em] text-primary">Reporting</p>
                <p className="mt-3 text-slate-300">Dashboards and exports summarizing stock health for stakeholders.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="flex min-h-screen snap-start flex-col px-6 py-12 lg:px-16">
          <div className="mx-auto flex h-full w-full max-w-5xl flex-col justify-center gap-10 animate-fade-up">
            <div>
              <p className="text-xs uppercase tracking-[0.5em] text-primary">System features</p>
              <h2 className="mt-3 text-3xl font-semibold text-white">Core functions mapped to the dashboard</h2>
              <p className="mt-3 text-sm text-slate-300">
                These are the workflows examiners will evaluate once they authenticate into the dashboard.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {systemFeatures.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-lg shadow-primary/10 transition duration-500 hover:-translate-y-1"
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="text-lg font-semibold text-white">{feature.title}</p>
                    <p className="mt-2 text-sm text-slate-300">{feature.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="faq" className="flex min-h-[80vh] flex-col px-6 py-12 lg:px-16">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 animate-fade-up">
            <div className="space-y-3 text-center">
              <h2 className="text-3xl font-semibold text-white">Frequently asked questions</h2>
              <p className="text-sm text-slate-300">
                Answers to the most common questions examiners have before launching the dashboard.
              </p>
            </div>
            <div className="space-y-4">
              {faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-lg shadow-primary/10"
                >
                  <p className="font-semibold text-white">{faq.question}</p>
                  <p className="mt-2 text-sm text-slate-300">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-slate-950/90 px-6 py-10 text-sm text-slate-400 lg:px-16">
        <div className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.45em] text-primary">Warehouse Information System</p>
            <p className="text-lg text-white">A Case Study of DABOL Nigeria Limited</p>
            <p className="mt-3 text-xs text-slate-400">
              Demonstrating secure authentication, access control, and dashboard navigation for Nigerian warehouse operations.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-slate-300">Navigation</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><a className="hover:text-white" href="#hero">Home</a></li>
              <li><a className="hover:text-white" href="#cta">Call to Action</a></li>
              <li><a className="hover:text-white" href="#intro">Description</a></li>
              <li><a className="hover:text-white" href="#features">Features</a></li>
              <li><a className="hover:text-white" href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-slate-300">Contact</p>
            <ul className="mt-3 space-y-2 text-xs">
              <li><a className="hover:text-white" href="mailto:security@pixel-hub.io">security@pixel-hub.io</a></li>
              <li><a className="hover:text-white" href="tel:+2348000000000">+234 800 000 0000</a></li>
              <li>Lagos • Abuja • Port Harcourt</li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-8 flex w-full max-w-6xl flex-col gap-3 border-t border-white/5 pt-4 text-center text-xs text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>&copy; {new Date().getFullYear()} Logistics Systems. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4 uppercase tracking-[0.3em] text-slate-400">
            <span>SOC2</span>
            <span>MFA READY</span>
            <span>FASTAPI CORE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
