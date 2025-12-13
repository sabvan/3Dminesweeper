"use strict";

const app_tms = new ThreeMineSweeper();
let sessionCookie;

$(function () {
    app_console.aboutInfo();

    sessionCookie = load_session_cookie();
    if (is_null_undf(sessionCookie)) {
        app_console.error('Cookies cannot be loaded', false, true);
        return;
    }
    update_session_cookie();

    loadLibraries(function() {
        app_console.info(lang.init_app);
        app_error.init();

        try {
            initThemes();
        } catch ($e) {
            app_console.exception($e);
            return;
        }

        if (Object.keys(theme_db).indexOf(sessionCookie.theme_app) !== -1) {
            theme = theme_db[sessionCookie.theme_app];
            cfg_app_theme = sessionCookie.theme_app;
        } else {
            sessionCookie.theme_app = cfg_app_theme;
            theme = theme_db[sessionCookie.theme_app];
            update_session_cookie();
        }

        app_console.info(lang.loading_theme.format(cfg_app_theme));
        try {
            applyTheme();
        } catch ($e) {
            app_console.exception($e);
            return;
        }

        setTimeout(function () {
            app_tms.init('#viewer');
            app_tms.start_game_directly();
        }, 150);
    });
});
