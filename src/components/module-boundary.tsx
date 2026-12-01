"use client";

import React from "react";

interface ModuleBoundaryProps {
  name: string;
  children: React.ReactNode;
}

interface ModuleBoundaryState {
  hasError: boolean;
}

export class ModuleBoundary extends React.Component<
  ModuleBoundaryProps,
  ModuleBoundaryState
> {
  constructor(props: ModuleBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ModuleBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    // Avoid leaking internal stack traces in production UI
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section className="pi-error-card" role="alert">
          <div className="pi-mono pi-error-kicker">MODULE RECOVERY</div>
          <h3>{this.props.name} paused safely</h3>
          <p className="pi-muted">
            Something unexpected happened inside this panel. Your local episode draft was not
            deleted—reload this module to continue.
          </p>
          <button
            type="button"
            className="pi-btn pi-btn-secondary"
            onClick={this.handleReset}
          >
            Reload {this.props.name}
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
