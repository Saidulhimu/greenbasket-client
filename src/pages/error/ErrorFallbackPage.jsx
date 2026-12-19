import { Component } from 'react';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-700 border border-red-200 flex items-center justify-center mb-5">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <h1 className="font-heading text-3xl font-bold text-earthy">
            Something went wrong
          </h1>
          <p className="text-sm text-muted max-w-md mt-2">
            {this.state.message}
          </p>
          <div className="flex flex-wrap gap-3 mt-6">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="gb-btn-primary text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              Reload Page
            </button>
            <a href="/" className="gb-btn-secondary text-sm">
              <Home className="w-4 h-4" />
              Homepage
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
