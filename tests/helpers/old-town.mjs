// These tests pin coordinates of the hand-cut Zone 1 town, which stays in the game behind ?blockout=0.
// Since 22 Dec the 3D-blockout town is the default; its floor, bases and routes are covered by tz1a / tz1b / town-light / tz1-default.
// Import this first, before any src module.
globalThis.location = { ...globalThis.location, search:'?blockout=0' };
