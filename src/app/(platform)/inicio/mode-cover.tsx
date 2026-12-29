import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Landscape } from "@/components/landscape";
import s from "./home.module.css";

type Action = { label: string; href: string } | { label: string; submit: () => Promise<void> };

export function ModeCover({ mode, context, title, note, action, prefetch }: {
  prefetch?: boolean;
  mode: "Rutas" | "Modo infinito";
  context?: string;
  title?: string;
  note: string;
  action?: Action;
}) {
  const night = mode === "Modo infinito";
  const id = night ? "infinite" : "routes";
  const control = { className: s.enter, "aria-describedby": id + "-details", "data-sound": "cover" };
  const label = <>{action?.label}<ArrowRight aria-hidden="true" /></>;

  return <article className={s.cover} aria-labelledby={id + "-title"}>
    <div className={s.art}><Landscape night={night} /></div>
    <div className={s.copy}>
      <div className={s.line}>
        <h2 id={id + "-title"}>{mode}</h2>
        {context && <small>{context}</small>}
      </div>
      <div id={id + "-details"} className={s.details}>
        {title && <h3>{title}</h3>}
        <p>{note}</p>
      </div>
      {action && ("href" in action
        ? <Link prefetch={prefetch} href={action.href} {...control}>{label}</Link>
        : <form action={action.submit}><button type="submit" {...control}>{label}</button></form>)}
    </div>
  </article>;
}
