import type { Concierto } from '../types/conciertos';

const fuente = 'https://raw.githubusercontent.com/yurigo/conciertos/master/conciertos.json';

export async function descargarConciertos(signal?: AbortSignal): Promise<Concierto[]> {
	const respuesta = await fetch(fuente, { signal });
	if (!respuesta.ok) throw new Error(`Respuesta de la agenda: ${respuesta.status}`);
	const datos = await respuesta.json();
	if (!Array.isArray(datos) || !datos.every(esConcierto)) {
		throw new Error('El JSON de conciertos no tiene el formato esperado');
	}
	return datos;
}

function esConcierto(dato: unknown): dato is Concierto {
	if (!dato || typeof dato !== 'object') return false;
	const c = dato as Partial<Concierto>;
	const fecha = typeof c.fecha === 'string' ? c.fecha : '';
	const instante = new Date(fecha + 'T00:00:00Z');
	return /^\d{4}-\d{2}-\d{2}$/.test(fecha) && !Number.isNaN(instante.valueOf()) &&
		instante.toISOString().startsWith(fecha) &&
		typeof c.lugar === 'string' && !!c.lugar.trim() &&
		typeof c.localidad === 'string' && !!c.localidad.trim() &&
		typeof c.ficticio === 'boolean' &&
		(c.hora === undefined || /^([01]\d|2[0-3]):[0-5]\d$/.test(c.hora)) &&
		(c.formato === undefined || typeof c.formato === 'string');
}

function sinDuplicados(conciertos: Concierto[]): Concierto[] {
	const claveLugar = (c: Concierto) => JSON.stringify([c.fecha, c.lugar.trim(), c.localidad.trim(), c.ficticio]);
	const conHora = new Set(conciertos.filter(c => c.hora).map(claveLugar));
	const unicos = new Map<string, Concierto>();
	for (const c of conciertos) {
		const lugar = claveLugar(c);
		if (!c.hora && conHora.has(lugar)) continue;
		const clave = JSON.stringify([lugar, c.hora]);
		const anterior = unicos.get(clave);
		unicos.set(clave, anterior ? { ...anterior, ...c } : c);
	}
	return [...unicos.values()];
}

const ordenFechaHora = (a: Concierto, b: Concierto) => a.fecha.localeCompare(b.fecha) ||
	(a.hora ?? '24:00').localeCompare(b.hora ?? '24:00');

/** Fecha de hoy en Madrid con formato AAAA-MM-DD, comparable con `Concierto.fecha`. */
export function hoyEnMadrid(): string {
	return new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
}

/** Conciertos de hoy en adelante, del más cercano al más lejano. */
export function conciertosProximos(conciertos: Concierto[], hoy = hoyEnMadrid()): Concierto[] {
	return sinDuplicados(conciertos.filter(c => c.fecha >= hoy)).sort(ordenFechaHora);
}

/** Conciertos ya celebrados, del más reciente al más antiguo. */
export function conciertosAnteriores(conciertos: Concierto[], hoy = hoyEnMadrid()): Concierto[] {
	return sinDuplicados(conciertos.filter(c => c.fecha < hoy)).sort((a, b) => ordenFechaHora(b, a));
}

/** Agrupa conciertos por año, conservando el orden recibido. */
export function agruparPorAnio(conciertos: Concierto[]): [string, Concierto[]][] {
	const grupos = new Map<string, Concierto[]>();
	for (const concierto of conciertos) {
		const anio = concierto.fecha.slice(0, 4);
		grupos.set(anio, [...(grupos.get(anio) ?? []), concierto]);
	}
	return [...grupos.entries()];
}

function formatearFecha(fecha: string): string {
	return new Date(fecha).toLocaleDateString('es-ES', {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC',
	});
}

export function fechaCartel(fecha: string) {
	const [anio, , dia] = fecha.split('-');
	const mes = new Date(fecha).toLocaleDateString('es-ES', { month: 'short', timeZone: 'UTC' }).replace(/\.$/, '');
	return { dia, mesAnio: `${mes} ${anio}`, completa: formatearFecha(fecha) };
}
