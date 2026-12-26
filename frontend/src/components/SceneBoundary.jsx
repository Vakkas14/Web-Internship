import { Component } from 'react';

export class SceneBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.error('3D preview failed', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
