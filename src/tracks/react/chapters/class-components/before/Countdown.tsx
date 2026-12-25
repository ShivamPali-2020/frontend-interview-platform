import { Component } from 'react'
import { watch } from './kitchens'

type Props = { city: string }
type State = { left?: number }

/** From a blog post of 2017. It works, so nobody has ever touched it. */
export class Countdown extends Component<Props, State> {
  state: State = {}
  stop?: () => void

  constructor(props: Props) {
    super(props)
    this.update = this.update.bind(this)
  }

  componentDidMount() {
    this.stop = watch(this.props.city, this.update)
  }

  componentWillUnmount() {
    this.stop?.()
  }

  update(left: number) {
    this.setState({ left: left })
  }

  render() {
    const { left } = this.state
    return (
      <p>
        {this.props.city}: <b role="timer">{left === undefined ? '…' : `${Math.ceil(left / 60)} minutes left`}</b>
      </p>
    )
  }
}
