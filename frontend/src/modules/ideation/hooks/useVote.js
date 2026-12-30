import { useAction } from '../../../services/hooks'
import * as ideas from '../services/ideaService'

export default function useVote(reload) {
  const [run] = useAction()
  return async idea => { if (await run(() => ideas.vote(idea.id))) reload() }
}
