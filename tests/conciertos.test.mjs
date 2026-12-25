import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as agenda from '../src/lib/conciertos.ts';

const fecha = '2027-01-23';
const bolo = { fecha, lugar: 'Sala de prueba', localidad: 'Barcelona', ficticio: true };

test('la agenda incluye hoy, ordena y no duplica el mismo concierto', () => {
  const proximos = [
    { ...bolo, fecha: '2027-04-17' },
    { ...bolo, fecha: '2026-12-01' },
    bolo, { ...bolo },
    { ...bolo, localidad: 'Girona' },
  ];
  assert.deepEqual(agenda.conciertosProximos(proximos, fecha).map(c => [c.fecha, c.localidad]), [
    [fecha, 'Barcelona'], [fecha, 'Girona'], ['2027-04-17', 'Barcelona'],
  ]);
});

test('dos pases el mismo día se conservan; una copia sin hora no duplica un pase', () => {
  const primero = { ...bolo, hora: '18:30' };
  const segundo = { ...bolo, hora: '20:30' };
  assert.deepEqual(agenda.conciertosProximos([bolo, primero, segundo], fecha), [primero, segundo]);
});

test('el archivo excluye hoy y muestra primero lo más reciente', () => {
  const pasado = { ...bolo, fecha: '2026-10-25' };
  const anterior = { ...bolo, fecha: '2026-06-20' };
  assert.deepEqual(agenda.conciertosAnteriores([anterior, pasado, bolo, pasado], fecha), [pasado, anterior]);
});

test('las piezas de fecha mantienen el día en cualquier zona horaria', () => {
  const { dia, mesAnio, completa } = agenda.fechaCartel('2027-01-01');
  assert.equal(dia, '01');
  assert.equal(mesAnio, 'ene 2027');
  assert.match(completa, /1 de enero de 2027/);
});
