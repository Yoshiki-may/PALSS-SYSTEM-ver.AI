import { Component, type ErrorInfo, type ReactNode } from 'react';
import { traceWiring } from '../modules/debug/wiringTrace';

type PageErrorBoundaryProps = {
  name: string;
  board: string;
  children: ReactNode;
};

type PageErrorBoundaryState = {
  hasError: boolean;
};

export class PageErrorBoundary extends Component<PageErrorBoundaryProps, PageErrorBoundaryState> {
  state: PageErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): PageErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    const context = {
      board: this.props.board,
      view: this.props.name,
      path: window.location.pathname,
    };
    console.error('[PAGE_ERROR]', { error, info, ...context });
    traceWiring('page.error', { message: error.message, stack: error.stack, ...context });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="bg-card rounded-2xl border border-border p-8">
          <p className="text-muted-foreground">表示中に問題が起きました。再読み込みしてください。</p>
        </div>
      );
    }

    return this.props.children;
  }
}
