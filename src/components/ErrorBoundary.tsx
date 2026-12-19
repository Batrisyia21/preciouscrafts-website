import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Something unexpected happened.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application error caught:', error, errorInfo);
  }

  private handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      let friendlyText =
        'Sorry, something went wrong while loading this page. Please try refreshing.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          if (parsed.error.toLowerCase().includes('permission')) {
            friendlyText =
              'You do not have permission to view or change this item. Please sign in with the shop owner account if you are the owner.';
          }
        }
      } catch {
        // Non-JSON error message, keep friendly plain-language fallback
      }

      return (
        <main className="min-h-screen bg-blush-cream flex items-center justify-center px-6 py-12">
          <div className="pc-card rounded-2xl max-w-lg w-full p-8 text-center">
            <h1 className="font-brand-script text-5xl text-rose-gold mb-4">
              PreciousCrafts
            </h1>
            <p className="text-cocoa-brown text-lg mb-6 leading-relaxed">
              {friendlyText}
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[48px] px-8 py-3 rounded-full bg-deep-rose hover:bg-deep-rose-hover text-white font-semibold text-base transition-colors cursor-pointer"
            >
              Refresh page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
