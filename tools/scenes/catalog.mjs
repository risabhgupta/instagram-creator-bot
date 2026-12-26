// What each animated scene accepts. Cue values are the default moment, as a share of the scene.
// sounds(c, d) lists effects in seconds from the scene's first word; c holds the resolved cues.
const taps = (d, rate) => Array.from({ length: Math.max(0, Math.floor((d - 0.3) * rate)) }, (_, i) => [i / rate + 0.29, "tick", -7]);
export const SCENES = {
  "pen-hidden": { about: "a hand writes behind a folder", options: ["ends"], scratch: () => [0, Infinity] },
  "pen-covered": { about: "writing in plain sight, then a folder slides in", cues: { cover: 0.5 }, options: ["text"], scratch: () => [0, Infinity], sounds: c => [[c.cover + 0.3, "whoosh", -7]] },
  "notes-copied": { about: "a machine copies a hidden note, then more", cues: { reveal: 0.38, more: 0.65 }, options: ["texts"], sounds: c => [[c.reveal, "hit", -3], [c.more + 0.35, "pop", -3], [c.more + 0.67, "pop", -3]] },
  "folder-cover": { about: "a labelled folder rises over pen and page", cues: { hide: 0.55 }, options: ["label"], scratch: c => [0, c.hide + 0.3], sounds: c => [[c.hide + 0.4, "hit", -5]] },
  "paper-plane": { about: "a note folds into a paper plane", cues: { fold: 0.5 }, options: ["lines"], sounds: c => [[c.fold + 0.6, "whoosh", -4]] },
  "phone-typing": { about: "a finger types on a blank keypad", sounds: (c, d) => taps(d, 3.4) },
  "digits-spin": { about: "the phone from behind while four digits spin", sounds: (c, d) => taps(d, 2.4) },
  "digits-lock": { about: "digits lock with ticks, then wobble", cues: { shake: 0.6 }, options: ["hits"], sounds: (c, d, o) => Array.from({ length: o.hits ?? 3 }, (_, i) => [0.7 + i * 0.55, "pop", -4]) },
  fingerprint: { about: "a fingertip unlocks the phone", cues: { touch: 0.7 }, sounds: c => { const t = Math.max(0.4, c.touch - 0.35); return [[t, "tick", 0], [t + 0.5, "chime", -5]]; } },
  "screen-cover": { about: "a hand slides over the screen", sounds: () => [[0.4, "pop", -4]] },
  "camera-eye": { about: "one security camera looks around" },
  "cameras-wake": { about: "a camera slides in and three switch on", cues: { on: 0.5 }, sounds: c => [[c.on, "hit", -3], [c.on + 0.25, "tick", 0], [c.on + 0.4, "tick", 0]] },
  lips: { about: "sculpted lips speak", options: ["view", "blur"] },
  "lips-score": { about: "lips speak while blocks light up", cues: { count: 0.5 }, options: ["hits", "total"], sounds: (c, d, o) => Array.from({ length: o.hits ?? 3 }, (_, i) => [c.count + i * 0.17, "pop", -3]) },
  shredder: { about: "a note goes through a shredder", options: ["text"] },
};
