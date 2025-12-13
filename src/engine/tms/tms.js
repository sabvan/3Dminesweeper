"use strict";

function ThreeMineSweeper() {
    this._events = null;
    this._viewer = null;
    this._mines = null;
    this._menu = null;
    this._generator = {
        facetarget: null,
        fun: '',
        item: '',
        latitude: null,
        longitude: null,
        mines: 0,
        order: null,
        type: 0,
    };
    const self = this;

    this.init = function (parentElement) {
        self._viewer = new TMSViewer();
        self._events = new TMSEvents();
        self._mines = new Minesweeper();
        self._menu = new TMSMenu();
        self._viewer.init(parentElement);
        self._events.set_viewer(self._viewer);
        self._events.set_minesweeper(self._mines);
        self._events.initEvents();
    };

    this.set_generator = function (type, order, face_target, latitude, longitude, fun, item) {
        this._generator.type = type;
        this._generator.facetarget = face_target;
        this._generator.fun = fun;
        this._generator.item = item;
        this._generator.latitude = latitude;
        this._generator.longitude = longitude;
        this._generator.order = order;
    };

    this.set_mines = function (mines) {
        this._generator.mines = mines;
    };

    this._generate = function () {
        let g = new GenCube();
        if (not_null_undf(this._generator.latitude)) g.set_latitude(this._generator.latitude);
        if (not_null_undf(this._generator.longitude)) g.set_longitude(this._generator.longitude);
        g.generate(-1, -1, -1, 1, 1, 1);
        g.set_type_id(9);
        return g;
    };

    this.abort = function () {
        self._viewer.delete_last_volume();
        self._mines.reset_game_ui();
        app_console.info(lang.reset_game);
    };

    this.load_menu = function () {
        self.abort();
        self._menu.main_menu();
    };

    this.start_game_directly = function () {
        self.set_generator(9, null, null, 20, 20, null, null);
        self.set_mines(0.20);
        self.new();
    };

    this.new = function () {
        self.abort();
        let gen = self._generate();
        let volume = gen.get_volume();
        let camera = gen.get_camera();

        if (!self._mines.new(volume, self._generator.mines, gen.get_genid(), gen.get_name(), gen.get_type_id())) {
            app_dialog.confirm(lang.error_message, lang.new_game_bad_volume, {
                cancelText: null,
                confirmButtonClass: app_dialog.options.buttons.DANGER,
                confirmText: lang.answer_ok,
                icon: 'fas fa-exclamation-triangle',
            });
            return;
        }

        self._events.set_volume(volume);
        self._viewer.set_camera_pos(camera.x, camera.y, camera.z);
        self._viewer.new(volume);
        self._mines.set_start_face(self._viewer);
        self._mines.new_game_ui();
        self._viewer.focus();
    };
}
