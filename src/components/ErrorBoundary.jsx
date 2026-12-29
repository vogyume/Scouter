import { Component } from 'react'
import { Button } from './ui/index.js'

// 화면을 그리거나 내려받다가 실패하면 안내를 보여 준다. resetKey가 바뀌면 다시 시도한다
export default class ErrorBoundary extends Component {
  state = { failed: false, resetKey: this.props.resetKey }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  static getDerivedStateFromProps({ resetKey }, state) {
    return resetKey === state.resetKey ? null : { failed: false, resetKey }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="empty" role="alert">
        <p className="mb-8">화면을 불러오지 못했어요. 새로고침해 주세요.</p>
        <Button onClick={() => window.location.reload()}>새로고침</Button>
      </div>
    )
  }
}
