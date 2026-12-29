// React
import { Component, type ReactNode } from "react";

export class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6 px-4 text-center">
        <h1 className="text-3xl font-medium tracking-tighter text-ink">Xəta baş verdi</h1>
        <p className="text-muted">
          Səhifə düzgün açılmadı. Ana səhifədən yenidən cəhd edin.
        </p>
        {/* A normal link reloads the site, which clears the error. */}
        <a
          href="/"
          className="btn-primary"
        >
          Ana səhifəyə qayıt
        </a>
      </div>
    );
  }
}
