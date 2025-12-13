"use strict";

function AppConsole() {
    this._consoleMessages = 0;
    this._totalConsoleMessages = 0;
    const self = this;

    this._format = function (msg) {
        if (is_null_undf(msg)) return '';
        return msg.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&apos;/g, "'");
    };

    this._getTimeString = function() {
        return new Date().toLocaleTimeString();
    };

    this._resetMessages = function () {
        self._consoleMessages += 1;
        self._totalConsoleMessages += 1;
        if (self._consoleMessages > cfg_total_console_messages_until_wipe) {
            console.clear();
            self.aboutInfo();
            self._consoleMessages = 0;
        }
    };

    this.info = function (msg) {
        if (cfg_verbose) {
            msg = self._format(msg);
            this._resetMessages();
            console.log('[{0}] {1}'.format(this._getTimeString(), msg));
        }
    };

    this.error = function (msg, w, force) {
        if (cfg_verbose || force) {
            msg = self._format(msg);
            let $m = w ? lang.error_message : '';
            this._resetMessages();
            console.error('[{0}] {2}{1}'.format(this._getTimeString(), msg, $m));
        }
    };

    this.exception = function (exceptionmsg, w) {
        if (cfg_verbose) {
            let $m = w ? 'Exception: ' : '';
            self._totalConsoleMessages -= 1;
            self._consoleMessages -= 1;
            this._resetMessages();
            if (is_string(exceptionmsg)) {
                console.error('{1}{0}'.format(exceptionmsg, $m));
            } else {
                console.error('{2}{0} {1}'.format(exceptionmsg.message, exceptionmsg.stack, $m));
            }
        }
    };

    this.warn = function (msg, w) {
        if (cfg_verbose) {
            msg = self._format(msg);
            let $m = w ? lang.error_message : '';
            this._resetMessages();
            console.warn('[{0}] {2}{1}'.format(this._getTimeString(), msg, $m));
        }
    };

    this.aboutInfo = function () {
        console.log('{0}'.format(aboutinfo.productname));
    };
}

const app_console = new AppConsole();
