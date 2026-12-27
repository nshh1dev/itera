import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Landscape } from "@/components/landscape";
import s from "./home.module.css";

type Action = { label: string; href: string } | { label: string; submit: () => Promise<void> };

export function ModeCover({ mode, progress, note, action }: {
  mode: "Rutas" | "Modo infinito";
  progress?: string;
  note: string;
  action?: Action;
}) {
  const night = mode === "Modo infinito";
  const id = night ? "infinite" : "routes";
  const control = { className: s.enter, "aria-describedby": id + "-note", "data-sound": "cover" };
  const label = <>{action?.label}<ArrowRight aria-hidden="true" /></>;

  return <article className={s.cover} aria-labelledby={id + "-title"}>
    <div className={s.art}><Landscape night={night} /></div>
    <div className={s.copy}>
      <div className={s.line}>
        <h2 id={id + "-title"}>{mode}</h2>
        {progress && <small>{progress}</small>}
      </div>
      <p id={id + "-note"}>{note}</p>
      {action && ("href" in action
        ? <Link href={action.href} {...control}>{label}</Link>
        : <form action={action.submit}><button type="submit" {...control}>{label}</button></form>)}
    </div>
  </article>;
}
