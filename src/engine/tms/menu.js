"use strict";

function TMSMenu() {
    this._fixedConfig = { type: 9, lat: 20, lng: 20, mines: 0.20 };
    this._dom = {
        container: $('#menu-container'),
        content: $('#menu-content'),
        footer: $('#menu-footer'),
        header: $('#menu-header'),
        menu: $('#menu'),
        subheader: $('#menu-subheader'),
    };
    const self = this;

    this.init_menu = function () {
        self._dom.header.find('.menu-header-title').html(aboutinfo.productname);
    };

    this.main_menu = function (disable_fade) {
        self.reset_menu();
        app_console.info(lang.load_menu);

        if (disable_fade) {
            self._dom.container.show();
        } else {
            self._dom.container.fadeIn();
        }

        app_dom.window.on('resize.menucontainer', self._set_content_height);

        let $buttons = generateID();
        self._dom.content.html('<div id="{0}" class="main-button-container"></div>'.format($buttons));
        let $btncontainer = $('#' + $buttons);
        self._add_button(lang.menu_new_game, 'btn-primary', $btncontainer, self._start_game);

        self._set_content_height();

        setTimeout(function () {
            $('.menu-header-icon').removeClass('slideInDown');
            $('.menu-header-title').removeClass('fadeIn');
        }, 2500);
    };

    this._set_content_height = function () {
        self._dom.content.css('height', self._get_content_height());
        setTimeout(function () {
            self._dom.content.css('height', self._get_content_height());
        }, 150);
    };

    this._start_game = function () {
        self.reset_menu();
        app_tms.set_generator(self._fixedConfig.type, null, null, self._fixedConfig.lat, self._fixedConfig.lng, null, null);
        app_tms.set_mines(self._fixedConfig.mines);
        app_tms.new();
    };

    this._add_button = function (text, theme, container, callback) {
        if (is_null_undf(callback)) callback = function () {};
        let $callback = function () { callback(); };
        if (is_null_undf(theme)) theme = 'btn-default';
        if (is_null_undf(container)) container = self._dom.content;
        let $id = generateID();
        container.append('<div class="menu-main-button"><button type="button" class="btn {2} hvr-shadow" id="{0}">{1}</button></div>'.format($id, text, theme));
        let btn = $('#' + $id);
        btn.on('click', $callback);
        return btn;
    };

    this._get_content_height = function () {
        return self._dom.container.innerHeight() - self._dom.header.innerHeight() - self._dom.subheader.innerHeight() - get_element_height(self._dom.footer) - 15;
    };

    this.reset_menu = function () {
        self._dom.container.hide();
        self._dom.subheader.empty();
        self._dom.subheader.hide();
        app_dom.window.off('resize.menucontainer');
        self._dom.content.empty();
        self._dom.content.css('display', 'inline-table');
        app_console.info(lang.reset_menu);
    };
}
