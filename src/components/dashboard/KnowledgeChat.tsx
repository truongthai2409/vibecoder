'use client'; 
 
import { useActionState } from 'react'; 
import { queryKnowledgeAction } from '@/app/(dashboard)/action/notes/query-knowledge'; 
import type { KnowledgeRecord } from '@/lib/ai/ai'; 
 
const initialState = { error: undefined as string | undefined }; 
 
export function KnowledgeChat() { 
  const [state, formAction, isPending] = useActionState( 
    queryKnowledgeAction, 
    initialState 
  ); 
 
  const hits = state?.hits ?? []; 
 
  return ( 
    <form action={formAction} className='space-y-4 rounded-lg border border-gray-200 bg-white p-6 shadow'> 
      <h2 className='text-xl font-semibold text-gray-900'>Knowledge chat</h2> 
      {state?.error && ( 
        <p className='rounded bg-red-50 px-4 py-2 text-sm font-medium text-red-700'> 
          {state.error} 
        </p> 
      )} 
      <div> 
        <label className='block text-sm font-medium text-gray-700'>Question</label> 
        <input name='prompt' required className='mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200' placeholder='Ask about your uploaded notes or docs' /> 
      </div> 
      <button 
        type='submit' 
        disabled={isPending} 
        className='w-full rounded bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50'> 
        {isPending ? 'Searching...' : 'Search'} 
      </button> 
      <div className='space-y-3 pt-2'> 
        {hits.length === 0 ? ( 
          <p className='text-sm text-gray-500'>Results will appear here.</p> 
        ) : ( 
          hits.map((hit) => (
            <HitCard key={hit.id} record={hit} />
          )) 
        )} 
      </div> 
    </form> 
  ); 
} 
 
function HitCard({ record }: { record: KnowledgeRecord }) { 
  return ( 
    <div className='rounded-lg border border-gray-100 bg-gray-50 p-4 text-sm'> 
      <div className='flex items-center justify-between text-xs uppercase tracking-wide text-gray-500'> 
        <span>{record.score ? 'score ' + record.score.toFixed(2) : 'result'}</span> 
        {record.source_url && ( 
          <a href={record.source_url} target='_blank' rel='noreferrer' className='text-sky-600'> 
            source 
          </a> 
        )} 
      </div> 
      <p className='mt-1 font-medium text-gray-900'>{record.title}</p> 
      <p className='text-gray-700'>{record.snippet}</p> 
    </div> 
  ); 
} 
