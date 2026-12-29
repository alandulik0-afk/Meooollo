import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Ett oväntat renderingsfel uppstod.',
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface border border-border-hairline rounded-xl p-8 text-center space-y-4">
            <h1 className="font-serif text-2xl font-medium text-ink">
              Något gick fel vid visningen
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              Sidan kunde inte laddas korrekt just nu. Försök att ladda om sidan.
            </p>
            {this.state.message && (
              <p className="text-xs font-mono text-ink-subtle bg-canvas border border-border-hairline rounded-lg p-3 break-words text-left">
                {this.state.message}
              </p>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium text-white bg-pine hover:bg-pine-hover rounded-lg transition-colors cursor-pointer"
            >
              Ladda om sidan
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
