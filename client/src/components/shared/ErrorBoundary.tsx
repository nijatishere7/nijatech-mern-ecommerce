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
        <h1 className="text-2xl font-bold text-slate-800">Xəta baş verdi</h1>
        <p className="text-gray-500">
          Səhifə düzgün açılmadı. Ana səhifədən yenidən cəhd edin.
        </p>
        {/* A normal link reloads the site, which clears the error. */}
        <a
          href="/"
          className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-dark transition-all"
        >
          Ana səhifəyə qayıt
        </a>
      </div>
    );
  }
}
