"use strict";

/**
 * Minesweeper implementation.
 *
 * @class
 * @constructor
 */
function Minesweeper() {

    /**
     * Stores volume reference.
     * @type {Volume}
     * @private
     */
    this._volume = null;

    /**
     * Stores last click
     * @type {{id: string, time: Date}}
     * @private
     */
    this._last_click = {
        id: '',
        time: new Date(),
    };

    /**
     * Game over.
     * @type {boolean}
     * @private
     */
    this._gameover = false;

    /**
     * First click happened - for safe initialization.
     * @type {boolean}
     * @private
     */
    this._first_click_done = false;

    /**
     * Pending mine placement (for safe first click).
     * @type {number}
     * @private
     */
    this._pending_mines = 0;

    /**
     * The designated safe starting face.
     * @type {Face|null}
     * @private
     */
    this._start_face = null;

    /**
     * Game status.
     * @type {{flags: number, mines: number, played: number, questions: number, total: number}}
     * @private
     */
    this._game_status = {
        flags: 0,
        mines: 0,
        played: 0,
        questions: 0,
        total: 0,
    };

    /**
     * Timer.
     * @private
     */
    this._timer = {
        dom: $('#game-time-counter'),
        init: null,
        timer: new easytimer.Timer(),
    };

    /**
     * Stores ui objects.
     * @private
     */
    this._dom = {
        facecount: $('#game-ui-face-counter'),
        flagcount: $('#game-ui-flag-counter'),
        minecount: $('#game-ui-mine-counter'),
        questioncount: $('#game-ui-question-counter'),
        resetbutton: $('#game-ui-button-reset'),
        viewer: $('#viewer'),
    };

    /**
     * Generator properties.
     * @private
     */
    this._generator = {
        id: '',
        mines: 0,
        name: '',
        type_id: 0,
    };

    /**
     * Check for min window size.
     * @private
     */
    this._check_size = {
        enabled: true,
        height: 520,
        opened: false,
        width: 640,
    };

    /**
     * Game reset.
     * @type {boolean}
     * @private
     */
    this._reset = false;

    /**
     * User is playing.
     * @type {boolean}
     * @private
     */
    this._is_playing = false;

    /**
     * Object pointer.
     * @type {Minesweeper}
     */
    const self = this;

    /**
     * Initialize minesweeper with volume but defer mine placement until first click.
     *
     * @function
     * @param {Volume} volume - Volume
     * @param {number} mines - Number of mines, if less than 1 it's treated as percentage
     * @param {string} id - Generator id
     * @param {string} name - Generator name
     * @param {number} type - Generator type
     * @returns {boolean} - Volume is valid
     */
    this.new = function (volume, mines, id, name, type) {

        // Get number of faces
        let tfaces = volume.get_total_faces(true);

        // Calculate total mines
        mines = Math.max(0, Math.min(mines, tfaces - 1));
        self._generator.mines = mines;
        if (mines < 1) mines *= tfaces;
        mines = Math.floor(mines);

        // Check if figure is valid
        if (tfaces === 0 || mines === 0 || mines > tfaces) return false;

        // Store for deferred placement
        self._pending_mines = mines;
        self._first_click_done = false;

        // Change game status
        self._gameover = false;
        self._is_playing = true;
        self._game_status.total = tfaces;
        self._game_status.played = 0;
        self._game_status.flags = 0;
        self._game_status.questions = 0;
        self._game_status.mines = mines;
        self._volume = volume;
        self._generator.id = md5(md5(id) + md5(mines));
        self._generator.name = name;
        self._generator.type_id = type;

        return true;
    };

    /**
     * Find and mark a top-facing face as the safe starting point.
     *
     * @function
     * @param {TMSViewer} viewer - Viewer reference for updating the face image
     */
    this.set_start_face = function (viewer) {
        let faces = self._volume.get_faces();
        let bestFace = null;
        let bestDist = Infinity;

        // Find a face on the top of the cube (XY+ plane, which is at z=1)
        // Face names are like "Fxy+-1", "Fxy+-2", etc.
        for (let i = 0; i < faces.length; i++) {
            let face = faces[i];
            if (!face.is_enabled()) continue;

            let faceName = face.get_name();
            // Look for faces on the top plane (xy+)
            if (faceName && faceName.toLowerCase().indexOf('fxy+') === 0) {
                // Get face center and prefer one near the middle of the top
                let center = face.get_center_coords();
                let distFromCenter = Math.sqrt(center.x * center.x + center.y * center.y);

                if (distFromCenter < bestDist) {
                    bestDist = distFromCenter;
                    bestFace = face;
                }
            }
        }

        // If no top face found, just pick the first enabled face
        if (!bestFace) {
            for (let i = 0; i < faces.length; i++) {
                if (faces[i].is_enabled()) {
                    bestFace = faces[i];
                    break;
                }
            }
        }

        if (bestFace) {
            bestFace.set_as_start_face();
            self._start_face = bestFace;
            bestFace.place_image(viewer);
            // Force material update on the volume mesh
            if (viewer._volume_meshes && viewer._volume_meshes.volume) {
                viewer._volume_meshes.volume.material.forEach(function(mat) {
                    mat.needsUpdate = true;
                });
            }
            viewer.render();
            app_console.info('Start face set: ' + bestFace.get_name());
        }
    };

    /**
     * Get the designated start face.
     *
     * @function
     * @returns {Face|null}
     */
    this.get_start_face = function () {
        return self._start_face || null;
    };

    /**
     * Place mines after first click, avoiding the clicked face and its neighbors.
     *
     * @function
     * @param {Face} safeFace - The face that was clicked first (should be safe)
     * @private
     */
    this._place_mines_safe = function(safeFace) {
        let faces = self._volume.get_faces();
        let tfaces = self._volume.get_total_faces(true);
        let mines = self._pending_mines;

        // Get safe zone (clicked face and its neighbors)
        let safeZone = new Set();
        safeZone.add(safeFace.get_id());
        let neighbors = safeFace.get_target_faces();
        for (let i = 0; i < neighbors.length; i++) {
            safeZone.add(neighbors[i].get_id());
        }

        // Create array of valid face indices (excluding safe zone)
        let validFaceIndices = [];
        for (let i = 0; i < tfaces; i++) {
            if (faces[i].is_enabled() && !safeZone.has(faces[i].get_id())) {
                validFaceIndices.push(i);
            }
        }

        // Place bombs randomly on valid faces
        let pm = 0;
        let attempts = 0;
        let maxAttempts = mines * 10;

        while (pm < mines && validFaceIndices.length > 0 && attempts < maxAttempts) {
            let randIndex = get_random_int(0, validFaceIndices.length - 1);
            let faceIndex = validFaceIndices[randIndex];

            if (!faces[faceIndex].has_bomb()) {
                faces[faceIndex].place_bomb();
                validFaceIndices.splice(randIndex, 1);
                pm++;
            }
            attempts++;
        }

        // If not enough valid faces, place remaining bombs in safe zone neighbors (but not clicked face)
        if (pm < mines) {
            for (let i = 0; i < neighbors.length && pm < mines; i++) {
                if (!neighbors[i].has_bomb() && neighbors[i].is_enabled()) {
                    neighbors[i].place_bomb();
                    pm++;
                }
            }
        }

        // Calculate percentage of placed mines
        let p = round_number(100 * pm / tfaces, 1);
        if (isNaN(p)) p = 0;
        app_console.info(lang.mines_placed.format(pm, p));

        // Set bomb counters for all faces
        for (let i = 0; i < tfaces; i++) {
            if (!faces[i].has_bomb()) {
                faces[i].set_bomb_count(faces[i].get_bomb_count());
            }
        }

        self._game_status.mines = pm;
        self._first_click_done = true;
    };

    /**
     * Get seconds between two dates.
     * @private
     */
    this._get_seconds_between = function(finish, init) {
        return (finish.getTime() - init.getTime()) / 1000;
    };

    /**
     * Play face.
     *
     * @function
     * @param {Face} face - Face to play
     * @param {boolean} lclick - Left or right click
     * @param {TMSViewer} viewer - Viewer reference
     */
    this.play = function (face, lclick, viewer) {

        // Not valid conditions
        if (is_null_undf(face) || self._gameover) return;

        // Click time
        let t = new Date();
        let ts = self._get_seconds_between(t, this._last_click.time);

        // If face played then only left click is allowed (double click to clear)
        if (face.is_played() && this._last_click.id === face.get_id() && ts < 0.20 && lclick && face.get_bomb_count() !== 0) {
            app_console.info(lang.mines_detected_double_lclick.format(ts));
            this._clear_zeros(face, viewer, true);
            self._update_counters();
            this._check_win();
        }

        // Stores last click
        this._last_click.id = face.get_id();
        this._last_click.time = t;

        // Return if played
        if (face.is_played()) return;

        // If left click, uncovers face
        if (lclick) {
            if (face.has_flag()) {
                return;
            }
            if (face.has_question()) {
                face.place_flag();
                self._game_status.questions -= 1;
                self._game_status.played -= 1;
            }

            // Safe first click - place mines now
            if (!self._first_click_done) {
                // Clear the start face marker from all faces
                if (self._start_face) {
                    self._start_face.clear_start_face();
                    self._start_face = null;
                }
                self._place_mines_safe(face);
            }

            face.play(viewer);
            face.place_image(viewer);
            self._game_status.played += 1;

            // Check bomb
            if (this._check_bomb(face, viewer)) return;

            // If face has zero bombs
            if (face.get_bomb_count() === 0) this._clear_zeros(face, viewer, false);
        } else {
            if (ts < 0.15) return;
            face.place_flag();
            face.place_image(viewer);
            if (face.has_flag()) {
                self._game_status.flags += 1;
                self._game_status.played += 1;
            } else if (face.has_question()) {
                self._game_status.flags -= 1;
                self._game_status.questions += 1;
            } else {
                self._game_status.questions -= 1;
                self._game_status.played -= 1;
            }
        }

        // Render scene
        viewer.render();
        self._update_counters();

        // Check win
        this._check_win();
    };

    /**
     * Clear zero bombs around a face.
     *
     * @function
     * @param {Face} face
     * @param {TMSViewer} viewer
     * @param {boolean} click_bombs
     * @private
     */
    this._clear_zeros = function (face, viewer, click_bombs) {
        let f = face.get_target_faces();
        for (let i = 0; i < f.length; i += 1) {
            if (f[i].is_enabled() && !f[i].is_played() && (!f[i].has_bomb() || click_bombs) && !f[i].has_flag() && !f[i].has_question()) {
                f[i].play(viewer);
                f[i].place_image(viewer);
                self._game_status.played += 1;
                if (this._check_bomb(f[i], viewer)) return;
                if (f[i].get_bomb_count() === 0) this._clear_zeros(f[i], viewer, true);
            }
        }
    };

    /**
     * Check if user clicked on a bomb.
     *
     * @function
     * @param {Face} face
     * @param {TMSViewer} viewer
     * @private
     */
    this._check_bomb = function (face, viewer) {
        if (face.has_bomb()) {
            self._gameover = true;
            app_console.info(lang.game_over);
            self._timer.timer.stop();

            // Explosion effect
            this._set_text_color('#ff1111');
            setTimeout(function () {
                self._new_game_after_lose();
            }, 1450);
            this._explotion_effect([face], viewer, 0);
            setTimeout(function () {
                self._explotion_secondary_effect([face], viewer, 0);
            }, 300);

            return true;
        }
        return false;
    };

    /**
     * Check user won.
     *
     * @function
     * @private
     */
    this._check_win = function () {

        // Fast check
        if (self._game_status.played !== self._game_status.total) {
            if (!((self._game_status.played + self._game_status.mines - self._game_status.flags - self._game_status.questions) === self._game_status.total)) return;
        }
        app_console.info(lang.game_checking_win_condition);

        // Check all faces has been played (except if they have a bomb)
        let $played = 0;
        let $f = self._volume.get_faces();
        for (let i = 0; i < $f.length; i += 1) {
            if (!$f[i].is_enabled()) continue;
            if ($f[i].is_played() && $f[i].has_bomb()) continue;
            if (!$f[i].is_played() && !$f[i].has_bomb()) continue;
            $played += 1;
        }
        if ($played !== self._game_status.total) return;

        // User won
        let $time = self._get_seconds_between(new Date(), this._timer.init);
        self._timer.timer.stop();
        self._gameover = true;
        self._set_text_color('#3dff4d');
        app_console.info(lang.game_finished.format($time));

        // Show win dialog
        self._new_game_after_win($time);
    };

    /**
     * Explosion effect when a bomb is pressed.
     *
     * @function
     * @param {Face[]} face
     * @param {TMSViewer} viewer
     * @param {number} call
     * @private
     */
    this._explotion_effect = function (face, viewer, call) {
        if (self._reset) return;

        let $f = [];
        let $f_id = [];
        for (let i = 0; i < face.length; i += 1) {
            face[i].explode(viewer);
            let $ff = face[i].get_target_faces();
            for (let j = 0; j < $ff.length; j += 1) {
                if (!$ff[j].has_exploded() && !$f_id.includes($ff[j].get_id())) {
                    $f.push($ff[j]);
                    $f_id.push($ff[j].get_id());
                }
            }
        }

        if ($f.length === 0 || !self._is_playing) return;
        setTimeout(function () {
            self._explotion_effect($f, viewer, call + 1);
        }, Math.floor(30 * Math.pow((call + 1), 0.20)));
    };

    /**
     * Explosion secondary effect.
     *
     * @function
     * @param {Face[]} face
     * @param {TMSViewer} viewer
     * @param {number} call
     * @private
     */
    this._explotion_secondary_effect = function (face, viewer, call) {
        if (self._reset) return;

        let $f = [];
        let $f_id = [];
        for (let i = 0; i < face.length; i += 1) {
            face[i].explode_secondary(viewer);
            let $ff = face[i].get_target_faces();
            for (let j = 0; j < $ff.length; j += 1) {
                if (!$ff[j].has_exploded_secondary() && !$f_id.includes($ff[j].get_id())) {
                    $f.push($ff[j]);
                    $f_id.push($ff[j].get_id());
                }
            }
        }

        setTimeout(function () {
            self._explotion_secondary_effect($f, viewer, call + 1);
        }, Math.floor(80 * Math.pow((call + 1), 0.10)));
    };

    /**
     * Set text color.
     *
     * @function
     * @param {string} color
     * @private
     */
    this._set_text_color = function (color) {
        self._dom.facecount.css('color', color);
        self._dom.flagcount.css('color', color);
        self._dom.minecount.css('color', color);
        self._dom.questioncount.css('color', color);
        self._timer.dom.css('color', color);
    };

    /**
     * Stops current game ui.
     *
     * @function
     */
    this.reset_game_ui = function () {
        this._set_text_color('#ffffff');

        self._timer.dom.html('00:00:00');
        this._timer.timer.stop();
        this._timer.timer.removeEventListener('secondsUpdated');

        this._dom.resetbutton.off('click');
        $('#help-popup').hide();
        if (self._check_size.enabled) app_dom.window.off('resize.checksize');

        this._dom.viewer.hide();
        app_console.info(lang.reset_ui);
    };

    /**
     * Creates new game ui.
     *
     * @function
     */
    this.new_game_ui = function () {
        this.reset_game_ui();
        app_console.info(lang.load_ui);

        // Timer
        this._timer.init = new Date();
        this._timer.timer.reset();
        this._timer.timer.start();
        this._timer.timer.addEventListener('secondsUpdated', function () {
            self._timer.dom.html(self._timer.timer.getTimeValues().toString());
        });

        // Set events
        this._dom.resetbutton.on('click', function () {
            let $reset = function () {
                self._reset = true;
                app_tms.new();
            };
            if (self._game_status.played === 0 || self._gameover) {
                $reset();
                return;
            }
            app_dialog.confirm(lang.reset_game_title, lang.reset_game_confirm, {
                confirm: $reset,
                confirmButtonClass: app_dialog.options.buttons.DANGER,
                icon: 'fas fa-exclamation-triangle',
                size: app_dialog.options.size.SMALL,
            });
        });

        // Update counters
        self._update_counters();

        // Check window size
        self._check_size.opened = false;
        if (self._check_size.enabled) {
            app_dom.window.on('resize.checksize', self._check_window_size);
            self._check_window_size();
        }

        // Show
        this._dom.viewer.show();

        // Disable reset status
        self._reset = false;
    };

    /**
     * Check window size popup.
     *
     * @function
     * @private
     */
    this._check_window_size = function () {
        let $w = app_dom.window.outerWidth();
        let $h = app_dom.window.outerHeight();
        if ($w >= self._check_size.width && $h >= self._check_size.height) {
            if (self._check_size.opened) app_dialog.close_last();
            self._check_size.opened = false;
            return;
        }
        if (self._check_size.opened) return;
        self._check_size.opened = true;
        app_dialog.confirm(lang.check_window_size_title, lang.check_window_size_info.format(round_number($w), round_number($h), round_number(self._check_size.width), round_number(self._check_size.height)), {
            cancelText: null,
            confirm: function () {
                self._check_window_size();
            },
            confirmButtonClass: app_dialog.options.buttons.DANGER,
            confirmText: lang.answer_ok,
            icon: 'fas fa-desktop',
            size: app_dialog.options.size.NORMAL,
        });
    };

    /**
     * Update counters.
     *
     * @function
     * @private
     */
    this._update_counters = function () {
        let $played = round_number(100 * self._game_status.played / self._game_status.total, 1);
        if (isNaN($played)) $played = 0;

        self._dom.facecount.html('{0}/{1} ({2}%)'.format(self._game_status.played, self._game_status.total, $played));
        self._dom.flagcount.html(self._game_status.flags);
        self._dom.minecount.html(self._game_status.mines);
        self._dom.questioncount.html(self._game_status.questions);
    };

    /**
     * Dialog after winning.
     *
     * @function
     * @param {number} time - Time in seconds
     * @private
     */
    this._new_game_after_win = function (time) {
        if (!self._is_playing) return;
        setTimeout(function () {
            let timeStr = round_number(time, time < 10 ? 3 : 2);
            app_dialog.confirm(lang.game_won_title, lang.game_won_content.format(timeStr) + '<br><br>' + lang.start_new_game, {
                confirm: function () {
                    self._reset = true;
                    app_tms.new();
                },
                backgroundDismiss: 'cancel',
                confirmButtonClass: app_dialog.options.buttons.SUCCESS,
                escapeCancelKey: true,
                icon: 'fas fa-trophy',
                size: app_dialog.options.size.SMALL,
            });
        }, 400);
    };

    /**
     * Dialog after losing.
     *
     * @function
     * @private
     */
    this._new_game_after_lose = function () {
        if (!self._is_playing) return;
        setTimeout(function () {
            app_dialog.confirm(lang.game_over, lang.start_new_game, {
                confirm: function () {
                    self._reset = true;
                    app_tms.new();
                },
                backgroundDismiss: 'cancel',
                confirmButtonClass: app_dialog.options.buttons.DANGER,
                escapeCancelKey: true,
                icon: 'fas fa-bomb',
                size: app_dialog.options.size.SMALL,
            });
        }, 400);
    };

}
