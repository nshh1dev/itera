"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import { useBrowserRoute } from "@/components/learning/use-browser-route";
import { useNavigationSounds } from "@/components/navigation-sounds";
import { Button } from "@/components/ui/button";
import { downloadCopy, storageMessage } from "@/lib/browser-notebook";
import { notifyReaders, withStorage } from "@/lib/browser-storage";
import { needsCopy, personalCopy } from "@/lib/browser-work";

export default function Settings() {
  const { data } = useBrowserRoute();
  const { theme, setTheme } = useTheme();
  const sound = useNavigationSounds();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(reminders?: boolean) {
    setBusy(true);
    try {
      await withStorage(async db => {
        if (reminders !== undefined) {
          await db.reminders(reminders);
          setMessage("Preferencia guardada.");
        } else {
          const copy = personalCopy(await db.snapshot());
          downloadCopy(JSON.stringify({ ...copy, partial: false }, null, 2));
          await db.requestedCopy(copy.revision);
          setMessage("Descarga solicitada. Comprueba que tienes el archivo y guárdalo en privado.");
        }
      });
      notifyReaders();
    } catch (error) { setMessage(storageMessage(error)); }
    finally { setBusy(false); }
  }
  return <div className="page-container max-w-3xl space-y-5">
    <h1 className="page-title">Configuración</h1>
    <section className="space-y-3">
      <h2 className="section-title">En este navegador</h2>
      <label className="block font-bold">Tema
        <select className="field mt-1 max-w-52" value={theme ?? "system"} onChange={event => setTheme(event.target.value)}>
          <option value="system">Del sistema</option><option value="dark">Oscuro</option><option value="light">Claro</option>
        </select>
      </label>
      <label className="flex min-h-11 items-center gap-3"><input type="checkbox" checked={!sound.muted} onChange={sound.toggle} />Sonidos de navegación</label>
      <p>Elige el editor y el tamaño del texto en el taller. El navegador recordará tu elección.</p>
    </section>
    <section className="space-y-3 border-t pt-5">
      <h2 className="section-title">Copia de mi cuaderno</h2>
      <p>Cada persona necesita un perfil de navegador distinto en un equipo compartido. Quien use tu perfil puede leer tu trabajo.</p>
      <p>Este cuaderno se guarda solo en este sitio y perfil. Si borras los datos del sitio o cierras una ventana privada, puedes perderlo.</p>
      <p>Espera a que termine el guardado en las demás pestañas. La copia JSON incluye tu código, apuntes, intentos y progreso. Puedes leerla fuera de Itera. No hay importación ni sincronización.</p>
      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" disabled={!data || busy} checked={data?.state.reminders ?? false} onChange={event => save(event.target.checked)} />
        Recordarme en Inicio que descargue una copia si hay cambios
      </label>
      {data === null && <p role="alert">No se pudo leer el cuaderno. Comprueba el almacenamiento del navegador.</p>}
      {data && needsCopy(data.state) && <p>Hay cambios desde la última solicitud de copia.</p>}
      <Button disabled={!data || busy} onClick={() => save()}>Descargar mi progreso</Button>
      <p role="status">{message}</p>
    </section>
  </div>;
}
