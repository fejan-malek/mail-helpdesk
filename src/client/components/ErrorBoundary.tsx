import React, { Component } from 'react';
import type { ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  componentStack: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null, componentStack: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(
      'ErrorBoundary caught:',
      error.message,
      errorInfo.componentStack
    );
    this.setState({ componentStack: errorInfo.componentStack || '' });
  }

  override render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }
      return (
        <div className="flex flex-col items-center justify-center gap-3 p-8 min-h-screen bg-gray-50 dark:bg-gray-900">
          <p className="text-sm text-red-500">Something went wrong</p>
          <p className="text-xs text-gray-400 dark:text-gray-500 max-w-md text-center">
            {this.state.error?.message}
          </p>
          {this.state.componentStack && (
            <pre className="text-[10px] text-gray-400 dark:text-gray-500 max-w-full overflow-auto max-h-32 mt-2">
              {this.state.componentStack}
            </pre>
          )}
          <button
            className="px-3 py-1 text-sm bg-[#d93900] text-white rounded mt-2"
            onClick={() =>
              this.setState({
                hasError: false,
                error: null,
                componentStack: '',
              })
            }
          >
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
