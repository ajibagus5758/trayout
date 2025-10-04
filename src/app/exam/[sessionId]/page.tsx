'use client'
import { useEffect, useMemo, useState } from 'react'

async function api(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(path, { ...init, headers });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  return data;
}

type Choice = { id: string; label: string; content: string };
type Question = { id: string; position: number; stem: string; type: string; choices: Choice[]; selectedChoiceId: string | null };

export default function ExamPage({ params }: { params: { sessionId: string } }) {
  const sessionId = params.sessionId;
  const [questions, setQuestions] = useState<Question[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setError(null);
        const s = await api(`/api/sessions/${sessionId}`);
        const q = await api(`/api/sessions/${sessionId}/questions`);
        const serverNow = q.now ? new Date(q.now).getTime() : Date.now();
        const serverDeadline = q.deadline ? new Date(q.deadline).getTime() : (s.deadline ? new Date(s.deadline).getTime() : (serverNow + 45*60_000));
        setDeadline(serverDeadline + (Date.now() - serverNow)); // drift adjust
        const list: Question[] = q.questions || [];
        setQuestions(list);
        const init: Record<string, string | null> = {};
        list.forEach(qq => { init[qq.id] = qq.selectedChoiceId ?? null; });
        setAnswers(init);
      } catch (e:any) {
        setError(e.message || 'Gagal memuat sesi');
      } finally { setLoading(false); }
    })();
  }, [sessionId]);

  const [tick, setTick] = useState(0);
  useEffect(() => { const id = setInterval(() => setTick(t => t+1), 1000); return () => clearInterval(id); }, []);

  const remainingMs = useMemo(() => (!deadline ? 0 : Math.max(0, deadline - Date.now())), [deadline, tick]);
  const mm = Math.floor(remainingMs / 60000);
  const ss = Math.floor((remainingMs % 60000) / 1000);

  useEffect(() => {
    if (deadline && remainingMs <= 0 && !submitting) { handleSubmit(); }
  }, [remainingMs, deadline]); // eslint-disable-line

  async function saveAnswer(qid: string, choiceId: string) {
    setAnswers(prev => ({ ...prev, [qid]: choiceId }));
    try {
      await api(`/api/sessions/${sessionId}/answers`, { method: 'POST', body: JSON.stringify({ questionId: qid, choiceId }) });
    } catch (e) { console.error(e); }
  }

  async function handleSubmit() {
    try {
      setSubmitting(true);
      await api(`/api/sessions/${sessionId}/submit`, { method: 'POST' });
      alert('Sesi disubmit!');
      window.location.href = '/dashboard';
    } catch (e:any) {
      alert(e.message || 'Gagal submit');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main className="p-6">Memuat sesi...</main>;
  if (error) return <main className="p-6 text-red-600">Error: {error}</main>;
  const q = questions[current];

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-[1fr_20rem]">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Ujian • Sesi #{sessionId}</h1>
          <div className="rounded border px-3 py-1 text-sm font-mono">⏱ {String(mm).padStart(2,'0')}:{String(ss).padStart(2,'0')}</div>
        </div>
        {q ? (
          <div className="space-y-4">
            <div className="card">
              <div className="mb-2 text-sm text-gray-500">Soal {current+1} dari {questions.length}</div>
              <div className="whitespace-pre-wrap">{q.stem}</div>
            </div>
            <div className="space-y-2">
              {q.choices.map(c => (
                <label key={c.id} className="flex cursor-pointer items-start gap-2 rounded border p-3">
                  <input type="radio" name={`q-${q.id}`} checked={answers[q.id] === c.id} onChange={() => saveAnswer(q.id, c.id)} />
                  <div>
                    <div className="font-medium">{c.label}</div>
                    <div className="text-sm text-gray-600 whitespace-pre-wrap">{c.content}</div>
                  </div>
                </label>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2">
              <button className="btn" disabled={current===0} onClick={()=>setCurrent(c=>Math.max(0,c-1))}>← Sebelumnya</button>
              <div className="text-sm text-gray-600">Jawaban: {answers[q.id] ? 'terpilih' : 'belum'}</div>
              <button className="btn" disabled={current===questions.length-1} onClick={()=>setCurrent(c=>Math.min(questions.length-1,c+1))}>Berikutnya →</button>
            </div>
            <div className="pt-2">
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Mengirim...' : 'Kumpulkan'}</button>
            </div>
          </div>
        ) : (<div>Tidak ada soal tersedia.</div>)}
      </section>
      <aside className="border-l pl-4">
        <div className="mb-3 text-sm font-medium">Peta Soal</div>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((qq, idx) => (
            <button key={qq.id} onClick={()=>setCurrent(idx)} className={'h-10 rounded border text-sm ' + (idx===current ? 'border-black' : answers[qq.id] ? 'bg-green-100' : 'bg-gray-50')} title={`Soal ${idx+1}`}>{idx+1}</button>
          ))}
        </div>
      </aside>
    </main>
  );
}
