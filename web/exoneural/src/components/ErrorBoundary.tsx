import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)] p-6">
          <div className="max-w-md w-full p-8 surface-panel text-center">
            <AlertTriangle className="w-10 h-10 text-[var(--status-false-positive)] mx-auto mb-4" strokeWidth={1.5} />
            <h2 className="text-xl font-medium text-[var(--text-primary)] mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              An unexpected error occurred while rendering this view. Try recovering or reloading the page.
            </p>

            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mb-6 text-left">
                <summary className="cursor-pointer text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)]">
                  Error details
                </summary>
                <pre className="mt-2 p-3 bg-[var(--bg-deep)] border border-[var(--border-hairline)] rounded-lg text-xs font-mono text-[var(--status-false-positive)] overflow-auto">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}

            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={this.handleRetry}
                className="flex items-center gap-2 px-4 py-2.5 bg-[var(--text-primary)] text-[var(--bg-deep)] text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                Try again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2.5 bg-[var(--bg-raised)] border border-[var(--border-hairline)] text-[var(--text-primary)] text-sm font-medium rounded-lg hover:border-[var(--border-strong)] transition-colors"
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
