"use strict";

/**
 * Manages application errors.
 *
 * @class
 * @constructor
 * @private
 */
function AppError() {

    /**
     * Error database.
     */
    this.error = {
        "cookiesDisabled": {
            "code": 1,
            "id": "cookiesDisabled",
            "moreinfo": "This browser cannot save cookies",
            "msg": "Cannot save cookies",
            "usingLocalStorage": "Cookies are disabled, using localStorage",
        },
        "errorThemeInit": {
            "code": 2,
            "id": "errorThemeInit",
            "msg": "Theme could not be loaded",
            "moreinfo": "Check your profile settings"
        },
        "themeNotExist": {
            "code": 3,
            "id": "themeNotExist",
            "msg": "Selected theme does not exist",
            "moreinfo": "Check your application theme settings"
        },
        "errorThemeApply": {
            "code": 4,
            "id": "errorThemeApply",
            "msg": "Error applying theme",
            "moreinfo": "Contact administrator"
        }
    };

    /**
     * Set error messages after lang loaded.
     *
     * @function
     */
    this.init = function () {
        // No-op for simplified version
    };

    /**
     * Writes an generic error with an exception.
     *
     * @function
     * @param {object} errorid - app_error.error object
     * @param {Error=} exceptionmsg - Exception object
     */
    this.throw_exception_id = function (errorid, exceptionmsg) {
        app_console.error('Error #{0} <{2}>: {1}.'.format(errorid.code, errorid.msg, errorid.id), false);
        if (not_null_undf(exceptionmsg)) app_console.exception(exceptionmsg);
    };

    /**
     * Writes an error ID.
     *
     * @function
     * @param {object} errorid - app_error.error object
     */
    this.error_id = function (errorid) {
        app_error.throw_exception_id(errorid, null);
    };

    /**
     * Throws an error notification.
     *
     * @function
     * @param {object} errorid - app_error.error object
     */
    this.error_message = function (errorid) {
        if (cfg_verbose) {
            console.error('Error #{0} <{2}>: {1}'.format(errorid.code, errorid.msg, errorid.id));
        }
    };

}

/**
 * Admin application errors.
 * @type {AppError}
 * @const
 */
const app_error = new AppError();
