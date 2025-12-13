
"use strict";

/**
 * Tolerance used by the application.
 * @global
 * @type {number}
 */
let MIN_TOL = 1e-12;

/**
 * Returns seconds elapsed from a given date.
 * @param {Date} date - Start date
 * @returns {number} - Seconds elapsed
 */
function get_seconds_from(date) {
    return (new Date() - date) / 1000;
}