import { Component, type ReactNode } from 'react';

type Props = {children: ReactNode};
type State = {failed: boolean};

export class ErrorBoundary extends Component<Props,State> {
  state: State = {failed:false};
  static getDerivedStateFromError(): State {return {failed:true};}
  retry = () => window.location.reload();
  render() {
    if (this.state.failed) return <main className="error-boundary wrap"><div className="panel"><span className="eyebrow"><span/>A QUICK RESET</span><h1>This page hit a snag.</h1><p>Your account and booking data are safe. Retry the page or head back to WeekendBuddyPK.</p><div className="flex flex-wrap gap-3"><button className="btn btn-dark" type="button" onClick={this.retry}>Retry this page</button><a className="btn btn-outline" href="/">Back to Home</a></div></div></main>;
    return this.props.children;
  }
}
