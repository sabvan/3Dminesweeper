"use strict";

/**
 * Simplified library manager for local-only game.
 * Libraries are loaded directly in HTML, this just provides stubs for compatibility.
 */

/**
 * Library manager stub.
 */
const app_library_manager = {
    lib: {
        THREEJS: 'threejs',
        MD5: 'md5',
        JQUERYCONFIRM: 'jquery-confirm',
        FONTAWESOME: 'fontAwesome',
        HOVERCSS: 'hover.css',
        ANIMATE: 'animateCSS',
        STATS: 'stats',
        DATGUI: 'datgui'
    },

    _imported_libraries: {},

    set_app_initialized: function() {},

    disable_hold_ready: function() {},

    get_imported_libraries: function() { return ''; },

    is_loaded_library: function() { return true; },

    import_async_library: function(lib, callback) {
        // Handle STATS library loading
        if (lib === this.lib.STATS) {
            if (this._imported_libraries[lib]) {
                if (callback) callback();
                return;
            }
            $.getScript('lib/stats.js/stats.js', function() {
                app_library_manager._imported_libraries[lib] = true;
                if (callback) callback();
            });
            return;
        }
        // Handle dat.GUI library loading
        if (lib === this.lib.DATGUI) {
            if (this._imported_libraries[lib]) {
                if (callback) callback();
                return;
            }
            this.load_css_lib('datgui', 'lib/dat.gui/dat.gui.min.css');
            $.getScript('lib/dat.gui/dat.gui.min.js', function() {
                app_library_manager._imported_libraries[lib] = true;
                if (callback) callback();
            });
            return;
        }
        if (callback) callback();
    },

    load_css_lib: function(lib, path) {
        if (this._imported_libraries[lib + '.css']) return;
        this._imported_libraries[lib + '.css'] = true;
        $('head').append('<link rel="stylesheet" type="text/css" href="' + path + '" media="screen">');
    }
};

/**
 * Load essential libraries.
 */
function loadLibraries(callback) {
    // Load Three.js
    $.getScript('lib/three.js/three.min.js', function() {
        $.getScript('lib/three.js/OrbitControls.min.js', function() {
            // Load MD5
            $.getScript('lib/md5/md5.min.js', function() {
                // Load jquery-confirm for dialogs
                app_library_manager.load_css_lib('jquery-confirm', 'lib/jquery-confirm/jquery-confirm.min.css');
                $.getScript('lib/jquery-confirm/jquery-confirm.min.js', function() {
                    // Load font-awesome
                    app_library_manager.load_css_lib('fontAwesome', 'lib/font-awesome/css/all.min.css');
                    // Load hover.css
                    app_library_manager.load_css_lib('hover', 'lib/hover/hover.min.css');
                    // Load animate.css
                    app_library_manager.load_css_lib('animate', 'lib/animate/animate.min.css');

                    if (callback) callback();
                });
            });
        });
    });
}

/**
 * Stub jQuery extensions to prevent errors.
 */
jQuery.fn.tooltipster = function() {};
jQuery.fn.alert = function() {};
jQuery.fn.confirm = function() {};
