import { useState } from 'react'

const notes = {
  projects: 'Zertainity helps students compare study options. AuraTune is a listening app.',
  stack: 'React · TypeScript · Python · Supabase · n8n',
  location: 'Kochi, Kerala, India',
}
export default function LabTerminal() {
  const [command, setCommand] = useState('stack')
  return <div className="rounded-2xl bg-slate-950 text-slate-200 p-6 font-mono text-sm">
    <p className="text-teal-300">johan@kochi ~ $ {command}</p>
    <p aria-live="polite" className="my-6 min-h-16">{notes[command]}</p>
    <div className="flex flex-wrap gap-3">{Object.keys(notes).map(key =>
      <button key={key} aria-pressed={command === key} onClick={() => setCommand(key)}
        className="py-2 underline underline-offset-4 aria-pressed:text-teal-300">{key}</button>)}</div>
  </div>
}
