import { useState } from 'react'
import { dayKey, toISO } from '../../lib/date.js'
import { Button, Modal } from '../../components/ui.jsx'
import TimePicker from '../../components/TimePicker.jsx'

export default function ReserveModal({ count, onClose, onReserve }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const at = date && time ? `${date}T${time}` : ''
  const past = at && at <= toISO(new Date())
  return (
    <Modal
      title="예약 발송"
      popovers
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>취소</Button>
          <Button variant="primary" disabled={!at || past} onClick={() => onReserve(at)}>
            예약하기
          </Button>
        </>
      }
    >
      <span className="b2 c-muted">{count}명에게 정한 시각에 보내요.</span>
      <div className="row gap-8 items-start">
        <label className="field fill">
          <span className="label">날짜</span>
          <input
            className="input"
            type="date"
            min={dayKey(new Date())}
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </label>
        <div className="field fill">
          <span className="label">시간</span>
          <TimePicker label="예약 시간" value={time} onChange={setTime} />
        </div>
      </div>
      {past && <span className="cap c-red">지금보다 뒤의 시각을 골라주세요.</span>}
    </Modal>
  )
}
