import { Component, type ReactNode } from 'react'

type Props = { onBreak: () => void; children: ReactNode }

/** What breaks behind this wall stays behind it. Only a class can do that. */
export class Wall extends Component<Props, { isBroken: boolean }> {
  state = { isBroken: false }
  static getDerivedStateFromError = () => ({ isBroken: true })
  /** React may render a broken part more than once, but it calls this one time. */
  componentDidCatch() {
    this.props.onBreak()
  }
  render() {
    return this.state.isBroken ? null : this.props.children
  }
}
