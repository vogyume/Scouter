import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Trash2 } from 'lucide-react'
import { useLoading } from '../store/useLoading.js'
import { useStore } from '../store/useStore.js'
import PageTitle from '../components/PageTitle.jsx'
import { Button, EmptyRow, IconButton, Modal, SearchField, Skeleton, SkeletonRows } from '../components/ui/index.js'

const SUBJECT_WIDTHS = [164, 186, 135]

function TemplateSkeletons() {
  return (
    <SkeletonRows count={3}>
      {i => (
        <>
          <td className="l">
            <Skeleton width={125} />
          </td>
          <td className="l">
            <Skeleton width={SUBJECT_WIDTHS[i]} />
          </td>
          <td>
            <Skeleton width={72} />
          </td>
          <td>
            <div className="row gap-4 end">
              <Skeleton width={142} height={28} radius="sm" />
              <Skeleton width={24} height={24} />
            </div>
          </td>
        </>
      )}
    </SkeletonRows>
  )
}

export default function TemplateList() {
  const { state, api, toast } = useStore()
  const loading = useLoading()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [removing, setRemoving] = useState(null) // 삭제 확인 중인 템플릿
  const rows = (loading ? [] : state.templates).filter(t => !query || t.name.includes(query))
  return (
    <div className="page mail-page">
      <div className="page-header">
        <PageTitle title="템플릿" loading={loading} />
      </div>
      <section className="panel pad-24">
        <div className="row gap-8 list-tools">
          <SearchField value={query} onChange={setQuery} placeholder="템플릿 이름으로 검색" />
          <span className="spacer" />
          <Button size="md" variant="primary" onClick={() => navigate('/mail/templates/new')}>
            <Plus size={14} />
            템플릿 생성
          </Button>
        </div>
        <div className="table-scroll">
          <table className="table">
            <thead>
              <tr>
                <th scope="col" className="l">
                  템플릿 목록{!loading && ` · ${rows.length}개`}
                </th>
                <th scope="col" className="l">
                  메일 제목
                </th>
                <th scope="col">수정일</th>
                <th scope="col" aria-label="관리" />
              </tr>
            </thead>
            <tbody>
              {loading && <TemplateSkeletons />}
              {rows.map(template => (
                // 키보드로 행을 여는 버튼. 클릭은 행으로 전달된다
                <tr
                  key={template.id}
                  className="click"
                  title="클릭하면 템플릿을 수정해요"
                  onClick={() => navigate(`/mail/templates/new?id=${template.id}`)}
                >
                  <td className="l m">
                    <button className="cell-btn">{template.name}</button>
                  </td>
                  <td className="l c-muted">{template.subject}</td>
                  <td>{template.updatedAt}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="row gap-4 end">
                      <Button size="sm" onClick={() => navigate(`/mail/compose?tpl=${template.id}`)}>
                        이 템플릿으로 메일 쓰기
                      </Button>
                      <IconButton label="템플릿 삭제" onClick={() => setRemoving(template)}>
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && rows.length === 0 && (
                <EmptyRow colSpan={4}>
                  {query
                    ? '조건에 맞는 템플릿이 없어요'
                    : '아직 템플릿이 없어요. 오른쪽 위 [템플릿 생성]으로 만들어 보세요.'}
                </EmptyRow>
              )}
            </tbody>
          </table>
        </div>
      </section>
      {removing && (
        <Modal
          title="템플릿을 삭제할까요?"
          onClose={() => setRemoving(null)}
          footer={
            <>
              <Button onClick={() => setRemoving(null)}>취소</Button>
              <Button
                variant="danger"
                onClick={() => {
                  api.templates.remove(removing.id)
                  setRemoving(null)
                  toast('템플릿을 지웠어요')
                }}
              >
                삭제
              </Button>
            </>
          }
        >
          <span className="b1 c-muted">{removing.name} 템플릿을 지우면 되돌릴 수 없어요.</span>
        </Modal>
      )}
    </div>
  )
}
