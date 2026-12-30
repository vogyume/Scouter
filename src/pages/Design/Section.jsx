import { SECTIONS } from './sections.js'

export default function Section({ id, action, ref, children }) {
  return (
    <section ref={ref} data-sec={id} className="panel pad-32 col gap-16 design-sec">
      <div className="row gap-8 px-4">
        <h2 className="h7 fill">{SECTIONS[id]}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}
