// Pati Paneli — yerel veri deposu. Her şey yalnızca bu cihazın tarayıcısında (localStorage) tutulur.
import { DEFAULT_ROUTINE, dayKey, nextDate, validateBackup } from './logic.js';

const KEY = 'patikozmos-panel-v1';
const uid = (p) => `${p}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const empty = () => ({ activePetId: null, pets: [], logs: {}, reminders: [], timer: null });

function read() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!d || !Array.isArray(d.pets)) return empty();
    return { ...empty(), ...d };
  } catch {
    return empty();
  }
}

export function createStore() {
  let s = read();
  const subs = new Set();
  let saveError = '';
  const commit = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
      saveError = '';
    } catch {
      saveError = 'Tarayıcı depolama alanı dolu ya da kapalı; değişiklikler bu sekme kapanınca kaybolabilir.';
    }
    subs.forEach((fn) => fn(s));
  };
  const pet = (id = s.activePetId) => s.pets.find((p) => p.id === id) || null;
  const log = (petId, date) => {
    s.logs[petId] ??= {};
    return (s.logs[petId][date] ??= { done: [], walks: [] });
  };

  return {
    get state() {
      return s;
    },
    get saveError() {
      return saveError;
    },
    subscribe: (fn) => subs.add(fn),
    pet,

    /* dostlar */
    addPet({ name, species, birth = '', photo = '', demo = false }) {
      const p = {
        id: uid('pet'),
        name: name.trim(),
        species,
        birth,
        photo,
        demo,
        weights: [],
        routine: DEFAULT_ROUTINE[species].map((label) => ({ id: uid('r'), label })),
        meal: null,
        card: { owner: '', phone: '', note: '', showPhoto: true },
      };
      s.pets.push(p);
      s.activePetId = p.id;
      commit();
      return p;
    },
    updatePet(id, patch) {
      const p = pet(id);
      if (!p) return;
      Object.assign(p, patch);
      commit();
    },
    removePet(id) {
      s.pets = s.pets.filter((p) => p.id !== id);
      delete s.logs[id];
      s.reminders = s.reminders.filter((r) => r.petId !== id);
      if (s.timer?.petId === id) s.timer = null;
      if (s.activePetId === id) s.activePetId = s.pets[0]?.id || null;
      commit();
    },
    setActive(id) {
      if (pet(id)) {
        s.activePetId = id;
        commit();
      }
    },
    addWeight(id, date, kg) {
      const p = pet(id);
      p.weights = p.weights.filter((w) => w.date !== date).concat({ date, kg }).sort((a, b) => a.date.localeCompare(b.date));
      commit();
    },
    removeWeight(id, date) {
      const p = pet(id);
      p.weights = p.weights.filter((w) => w.date !== date);
      commit();
    },

    /* günlük rutin */
    log: (petId, date) => s.logs[petId]?.[date] || { done: [], walks: [] },
    toggleDone(petId, date, itemId) {
      const l = log(petId, date);
      l.done = l.done.includes(itemId) ? l.done.filter((x) => x !== itemId) : [...l.done, itemId];
      commit();
    },
    addRoutineItem(petId, label) {
      pet(petId).routine.push({ id: uid('r'), label: label.trim() });
      commit();
    },
    removeRoutineItem(petId, itemId) {
      const p = pet(petId);
      p.routine = p.routine.filter((r) => r.id !== itemId);
      commit();
    },

    /* yürüyüş sayacı */
    startWalk(petId) {
      s.timer = { petId, start: Date.now() };
      commit();
    },
    stopWalk() {
      const t = s.timer;
      if (!t) return null;
      const end = Date.now();
      const min = Math.max(1, Math.round((end - t.start) / 60000));
      log(t.petId, dayKey(new Date(t.start))).walks.push({ start: t.start, end, min });
      s.timer = null;
      commit();
      return min;
    },
    cancelWalk() {
      s.timer = null;
      commit();
    },
    removeWalk(petId, date, start) {
      const l = log(petId, date);
      l.walks = l.walks.filter((w) => w.start !== start);
      commit();
    },

    /* hatırlatıcılar */
    addReminder({ petId, title, date, repeat }) {
      s.reminders.push({ id: uid('rem'), petId, title: title.trim(), date, repeat, history: [] });
      commit();
    },
    completeReminder(id) {
      const r = s.reminders.find((x) => x.id === id);
      if (!r) return null;
      const next = nextDate(r.date, r.repeat);
      r.history = [...(r.history || []), dayKey()].slice(-24);
      if (next) r.date = next;
      else s.reminders = s.reminders.filter((x) => x.id !== id);
      commit();
      return next;
    },
    removeReminder(id) {
      s.reminders = s.reminders.filter((x) => x.id !== id);
      commit();
    },

    /* yedek */
    exportBackup() {
      return JSON.stringify({ app: 'pati-paneli', version: 1, exportedAt: new Date().toISOString(), data: s }, null, 2);
    },
    importBackup(text) {
      const data = validateBackup(JSON.parse(text));
      s = { ...empty(), ...data, timer: null };
      if (!pet(s.activePetId)) s.activePetId = s.pets[0]?.id || null;
      commit();
    },
    clearAll() {
      s = empty();
      commit();
    },
  };
}
