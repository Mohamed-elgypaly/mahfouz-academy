// src/utils/helpers.js

/**
 * Dispatches a custom event on the window object.
 * @param {string} eventName
 * @param {any} detail
 */
function dispatchCustomEvent(eventName, detail = {}) {
  window.dispatchEvent(new CustomEvent(eventName, { detail }));
}

/**
 * Formats a given time string (e.g. "10:00") and ampm into a localized format.
 * @param {string} time 
 * @param {string} ampm 
 * @returns {string}
 */
function formatClassTime(time, ampm) {
  return `${time} ${ampm}`;
}

/**
 * Returns user display initials from displayName.
 * @param {string} name 
 * @returns {string}
 */
function getInitials(name) {
  if (!name) return '??';
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

window.helpers = {
  dispatchCustomEvent,
  formatClassTime,
  getInitials
};
