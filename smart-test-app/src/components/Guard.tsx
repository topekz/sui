import { Component, type ReactNode } from 'react';
/** If one page fails, the rest of the app and the saved work stay usable. */
export class Guard extends Component<{ children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() { return { bad: true }; }
  render() { return this.state.bad ? <div role="alert"><h1 className="text-3xl">This page could not be shown</h1><p className="my-4">Your saved work is safe. Open another page from the menu, or reload this one.</p><button className="btn btn-main" onClick={() => location.reload()}>Reload</button></div> : this.props.children; }
}
