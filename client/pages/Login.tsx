import AuthPanel from "@/components/auth/AuthPanel";
import { Link } from "react-router-dom";

export default function Login() {
  const usp = [
    "FastAPI-secured endpoint",
    "Optional MFA challenge",
    "Password reset and audit trails",
  ];

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-slate-900 to-slate-950 opacity-90" />

      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/5 bg-slate-950/80 px-6 py-4 shadow-lg shadow-slate-950/20 backdrop-blur-xl lg:px-16">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-6 text-sm text-slate-300">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-white shadow-lg shadow-primary/30">
              WH
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.35em] text-primary/70">Warehouse Information System</p>
              <p className="text-lg font-semibold text-white">DABOL Nigeria Limited</p>
            </div>
          </Link>
          <nav className="ml-auto hidden items-center gap-5 text-[11px] uppercase tracking-[0.3em] md:flex">
            <a className="hover:text-white" href="/#hero">
              Home
            </a>
            <a className="hover:text-white" href="/#intro">
              About
            </a>
            <a className="hover:text-white" href="/#features">
              Core Features
            </a>
            <a className="hover:text-white" href="/#faq">
              FAQ
            </a>
          </nav>
        </div>
      </header>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col gap-10 px-6 py-24 lg:flex-row lg:items-center lg:px-10">
        <section className="flex-1 space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-primary">
            Access Control
          </p>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Authenticate once. Command every warehouse workflow.
            </h1>
            <p className="text-lg text-slate-300">
              Corporate sign-in wired to our FastAPI security layer with session token expiration, optional MFA, and recovery flows. Launch into the executive dashboard after successful authentication.
            </p>
          </div>
          <ul className="space-y-2 text-sm text-slate-300">
            {usp.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                {item}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
            <span className="rounded-full border border-white/20 px-4 py-1 uppercase tracking-[0.2em]">SOC2</span>
            <span className="rounded-full border border-white/20 px-4 py-1 uppercase tracking-[0.2em]">Zero Trust</span>
            <span className="rounded-full border border-white/20 px-4 py-1 uppercase tracking-[0.2em]">FastAPI</span>
          </div>
        </section>

        <section className="w-full max-w-lg">
          <AuthPanel showHeader={false} />
          <p className="mt-4 text-center text-xs text-slate-400">
            Need assistance? <a href="mailto:support@pixel-hub.io" className="text-primary">Contact Security Operations</a>
          </p>
        </section>
      </div>
    </div>
  );
}
