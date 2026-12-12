// GitHub conserva created_at al repetir un workflow, aunque cambie de día.
export function inicioDelIntento(run) {
  const inicio = run.run_attempt > 1 ? run.run_started_at : run.created_at
  if (!Number.isFinite(Date.parse(inicio))) throw Error('Falta la fecha de inicio del intento')
  return inicio
}

// Al repetir solo los fallidos, la API vuelve a listar los demás trabajos con sus horas de antes: no corrieron ahora.
export function trabajosDelIntento(run, jobs) {
  const inicio = Date.parse(inicioDelIntento(run))
  return jobs.filter(j => !(Date.parse(j.started_at) < inicio))
}
