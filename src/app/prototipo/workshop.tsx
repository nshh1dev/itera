import { useContext, useRef, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronRight, CircleAlert, CodeXml, GripVertical, Lightbulb, Minus, PanelLeftClose, PanelLeftOpen, Play, Plus, Trophy } from "lucide-react";
import CodeEditor from "@/components/practice/code-editor";
import { usePanelSize } from "@/components/practice/use-panel-size";
import { Dialog, Draw, Favorite } from "./controls";
import { Sound } from "./sound";
import { aids, compare, Guide, hasAlternative, needs, reason, solution, Text, type Aid } from "./guide";
import { blank, modules, pending, preview, record, skills, steps, tags, training, type Id, type Lessons, type Scenario, type Session, type Work } from "./model";
import s from "./prototype.module.css";

export function Workshop({ id, lessons, state, update, go }: {
  id: Id; lessons: Lessons; state: Session; update: (change: Partial<Session>) => void;
  go: (page: Id | "rutas") => void;
}) {
  const play = useContext(Sound);
  const lesson = lessons[id];
  const { title, examples, starter, minutes } = lesson;
  const { level, mode, topic } = tags(id);
  const infinite = training(id);
  const work = state.work[id] ?? blank;
  const code = work.code ?? starter;
  const { result } = work;
  const [aid, setAid] = useState<Aid>();
  const [celebrate, setCelebrate] = useState(false);
  const [editing, setEditing] = useState(false);
  const [scenario, setScenario] = useState<Scenario>("public");
  const panel = usePanelSize(43, 30, 56);
  const [hidden, setHidden] = useState(false);
  const panelLabel = hidden ? "Mostrar enunciado" : "Ocultar enunciado";
  const focus = useRef<{ focus(): void } | null>(null);
  const next = infinite ? undefined : pending(state, id);
  const completed = steps.filter(item => state.work[item]?.solved).length;
  const moduleDone = modules.some(unit => unit.steps.some(item => item === id) && unit.steps.every(item => state.work[item]?.solved));
  const sibling = id === "B10.2" ? "B10.3" : id === "B10.3" ? "B10.2" : undefined;
  const functions = !!examples[0].input;
  const save = (change: Partial<Work>) => update({ work: { ...state.work, [id]: { ...work, ...change } } });
  function advance(page: Id | "rutas") {
    play("step");
    go(page);
  }
  function open(aid: Aid) {
    play("hint");
    if (aid === solution) save({ help: true });
    setCelebrate(false);
    setAid(aid);
  }
  function check(example: boolean) {
    const outcome = preview(lesson, work, scenario, example);
    save(record(work, outcome));
    if (scenario !== "public") setScenario("public");
    const celebrate = !example && outcome.kind === "correct" && !work.solved;
    if (celebrate) setCelebrate(true);
    play(celebrate ? "win" : outcome.kind === "correct" ? "check" : "retry");
  }
  const changeCode = (value: string) => save({ code: value, result: undefined });
  const continuation = infinite ? <Draw state={state} lessons={lessons} open={go} update={update} compact /> :
    <button className={s.primary} onClick={() => advance(next ?? "rutas")}>{next ? "Siguiente ejercicio" : "Revisar recorrido"} <ArrowRight /></button>;
  const guide = (label: Aid) => <button key={label} onClick={() => open(label)}>
    {label === needs ? <BookOpen /> : <Lightbulb />}{label}<ChevronRight />
  </button>;
  return <>
    <div className={s.context}>
      {infinite ? <Draw state={state} lessons={lessons} open={go} update={update} /> : <span>{completed}/{steps.length} · Rutas</span>}
      <Favorite id={id} state={state} update={update} />
      <small>Simulación · sin ejecutar Python</small>
    </div>
    <div className={s.tabs}>
      <button aria-pressed={!editing} onClick={() => { if (editing) play("unfold"); setEditing(false); }}><BookOpen /> Enunciado</button>
      <button aria-pressed={editing} onClick={() => { if (!editing) play("fold"); setEditing(true); }}><CodeXml /> Código</button>
    </div>
    <div className={s.workspace} data-editing={editing} data-hidden={hidden}
      style={{ gridTemplateColumns: hidden ? "minmax(0,1fr)" : `${panel.value}% 1rem minmax(0,1fr)` }}>
      <section className={s.prompt} id="enunciado" aria-label="Enunciado">
        <div className={s.line}><p className={s.eyebrow}>{id} · {level}</p><small>{minutes} min</small></div>
        <h1>{title}</h1>
        <p className={s.tags}>{topic} · {mode}{id === "T77-ambas" && " · Variante de T77"}{work.solved && " · Repaso"}</p>
        {guide(needs)}
        <Text value={lesson.task} />
        <h2>{functions ? "Ejemplos" : "Salida esperada"}</h2>
        <div className={s.examples}>
          {examples.map(({ input, output }) => <div key={input}>{input && <><code>{input}</code><ArrowRight aria-label="devuelve" /></>}<code>{output}</code></div>)}
        </div>
        <div className={s.aids}>{aids.filter(aid => aid !== needs && (aid !== compare || hasAlternative(id))).map(guide)}</div>
        {sibling && <button className={s.link} onClick={() => advance(sibling)}>Comparar con {sibling} <ArrowRight /></button>}
      </section>
      <div className={s.grip} role="separator" aria-label="Ajustar ancho del enunciado" aria-controls="enunciado"
        aria-orientation="vertical" tabIndex={0} aria-valuemin={30} aria-valuemax={56}
        aria-valuenow={Math.round(panel.value)} aria-valuetext={`${Math.round(panel.value)} % del ancho`}
        onKeyDown={event => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          panel.step(event.key === "ArrowLeft" ? -1 : 1);
        }}
        onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={event => {
          const grip = event.currentTarget;
          if (!grip.hasPointerCapture(event.pointerId)) return;
          const grid = grip.parentElement!.getBoundingClientRect();
          panel.move((event.clientX - grid.left - grip.offsetWidth / 2) / grid.width * 100);
        }}
        onLostPointerCapture={panel.finish} onPointerCancel={panel.finish}>
        <GripVertical />
      </div>
      <section className={s.lab} aria-label="Código y resultados">
        <div className={s.editorBar}>
          <button className={`${s.icon} ${s.collapse}`} onClick={() => { play(hidden ? "unfold" : "fold"); setHidden(!hidden); }}
            aria-label={panelLabel} title={panelLabel} aria-controls="enunciado" aria-expanded={!hidden}>
            {hidden ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
          <b><CodeXml /> Python</b>
          <button className={s.link} onClick={() => update({ simple: !state.simple })}>{state.simple ? "Usar Monaco" : "Editor sencillo"}</button>
          <button className={s.icon} aria-label="Reducir código" disabled={state.size <= 14} onClick={() => update({ size: state.size - 2 })}><Minus /></button>
          <small>{state.size}</small>
          <button className={s.icon} aria-label="Ampliar código" disabled={state.size >= 24} onClick={() => update({ size: state.size + 2 })}><Plus /></button>
        </div>
        <div className={s.editor}>
          {state.simple ? <textarea spellCheck={false} autoCapitalize="off" aria-label="Editor sencillo de Python" style={{ fontSize: state.size }} value={code}
            ref={element => { focus.current = element; }} onChange={event => changeCode(event.target.value)}
            onKeyDown={event => {
              if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); check(!event.shiftKey); }
            }} /> : <CodeEditor key={String(state.dark)} code={code} language="python" fontSize={state.size} autocomplete
              onChange={changeCode} onRun={() => check(true)} onSubmit={() => check(false)} focusRef={target => { focus.current = target; }} />}
        </div>
        <div className={s.simulator}>
          <label>Simular<select value={scenario} onChange={event => setScenario(event.target.value as Scenario)}>
            <option value="public">{functions ? "Primer ejemplo" : "Avisos con print"}</option><option value="syntax">Error de sintaxis</option><option value="offline">Interrupción</option>
          </select></label>
          {functions && scenario === "public" && <label>Salida simulada<input type="number" value={work.output ?? (infinite ? "-1" : "0")} onChange={event => save({ output: event.target.value, result: undefined })} /></label>}
        </div>
        <div className={s.run}>
          <button className={s.link} onClick={() => check(true)}><Play /> Probar ejemplo</button>
          <button className={s.primary} onClick={() => check(false)}><Check /> Comprobar solución</button>
        </div>
        <section className={s.result} tabIndex={0} onKeyDown={event => { if (event.key === "Escape") focus.current?.focus(); }} aria-label="Resultados" aria-live="polite">
          {result ? <><b>{result.kind === "correct" ? <Check /> : <CircleAlert />}{result.message}</b><p>{result.detail}</p></>
            : <><b>{work.solved ? "Ya superaste este reto" : "Resultados"}</b><p>{functions ? "Indica la salida del primer ejemplo para ensayar la comprobación. El código no se evalúa." : "La muestra compara un print con texto por línea. Probar no da progreso."}</p></>}
        </section>
        {work.solved && !infinite && <div className={s.next}>{next && <span>Pendiente · {next}</span>}{continuation}</div>}
      </section>
    </div>
    {aid && <Guide aid={aid} lesson={lesson} close={() => setAid(undefined)} />}
    {celebrate && <Dialog title="¡Lo lograste!" close={() => setCelebrate(false)}>
      <div className={s.medal}><Trophy /><h3>{skills[id]}</h3></div>
      <p>{infinite ? "Un reto más en tu historial. Tu ruta sigue en el mismo punto." : `${completed} de ${steps.length} ejercicios de muestra. ${!next ? "¡Completaste el recorrido!" : moduleDone ? "¡Módulo completo!" : `Siguiente pendiente: ${next}.`}`}</p>
      {work.help && <p>Consultaste la solución. Conservas el aprobado. Para practicar sin ayuda, prueba de nuevo otro día.</p>}
      <div className={s.next}>{continuation}</div>
      <div className={s.aids}>{guide(reason)}{hasAlternative(id) && guide(compare)}</div>
      <button className={s.link} onClick={() => { setCelebrate(false); requestAnimationFrame(() => focus.current?.focus()); }}>Revisar mi código</button>
    </Dialog>}
  </>;
}
