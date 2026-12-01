/**
 * Matriz de microlocalización (opcional).
 * Puntaje ponderado = Σ (peso_i × calificación_i)  → SUMAPRODUCTO en Excel.
 */
export function calcularLocalizacion(localizacion) {
  if (!localizacion?.habilitada || !localizacion.alternativas?.length) {
    return { habilitada: false, alternativas: [], seleccionada: null, sumaPesos: 0 };
  }
  const { alternativas, criterios } = localizacion;

  const puntajes = alternativas.map((alt) => ({
    ...alt,
    puntaje: criterios.reduce((acc, c) => acc + c.peso * (c.calificaciones?.[alt.id] ?? 0), 0),
  }));

  const maximo = Math.max(...puntajes.map((p) => p.puntaje));
  const seleccionada = puntajes.find((p) => p.puntaje === maximo);

  return {
    habilitada: true,
    alternativas: puntajes.map((p) => ({ ...p, seleccionada: p.id === seleccionada.id })),
    seleccionada,
    sumaPesos: criterios.reduce((acc, c) => acc + c.peso, 0),
  };
}
