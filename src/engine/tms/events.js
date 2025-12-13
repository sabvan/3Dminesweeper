"use strict";

function TMSEvents() {
    this._viewer = null;
    this._hasKeyPressed = false;
    this._hasMouseOver = false;
    this._hasMousePressed = false;
    this._mouseMoveDrag = false;
    this._eventID = {
        blur: 'blur.canvas',
        click: 'click.canvas',
        keydown: 'keydown.canvas',
        keyup: 'keyup.canvas',
        mousedown: 'mousedown.canvas',
        mouseout: 'mouseout.canvas',
        mouseover: 'mouseover.canvas',
        mouseup: 'mouseup.canvas',
        mousewheel: 'mousewheel.canvas',
        wheel: 'wheel.canvas',
        windowmousemove: 'mousemove.rectzoom',
    };
    this._mouse = { inside: false, x: 0, y: 0 };
    this._last_hover_face = null;
    this._volume = null;
    this._three_camera = null;
    this._canvas_parent = null;
    this._scene = null;
    this._raycaster = null;
    this._minesweeper = null;
    this._altevents = false;
    const self = this;

    this.set_viewer = function (v) {
        self._viewer = v;
        self._three_camera = v.get_camera();
        self._canvas_parent = v.get_canvas_parent();
        self._scene = v.get_scene();
        self._raycaster = v.get_raycaster();
    };

    this.set_minesweeper = function (m) {
        self._minesweeper = m;
    };

    this.set_volume = function (volume) {
        this._volume = volume;
    };

    this.initEvents = function () {
        if (is_null_undf(this._canvas_parent)) return;

        this._canvas_parent.on(self._eventID.mousewheel, function (e) {
            stop_wheel_event(e);
            e.preventDefault();
            self._viewer.animate_frame();
        });

        this._canvas_parent.on(self._eventID.mousedown, function (e) {
            if ($(e.target).closest('#game-panel, #help-popup, #title-panel').length > 0) return;
            e.preventDefault();
            self._viewer.focus();
            self._viewer.animate_frame();
            self._hasMouseOver = true;
            self._hasMousePressed = true;
        });

        this._canvas_parent.on(self._eventID.blur, function () {
            self._hasMousePressed = false;
            self._hasKeyPressed = false;
            self._viewer.stop_camera();
        });

        this._canvas_parent.on(self._eventID.mouseover, function () {
            self._hasMouseOver = true;
        });
        this._canvas_parent.on(self._eventID.mouseout, function () {
            self._hasMouseOver = false;
        });

        this._canvas_parent.on(self._eventID.mousedown, function (e) {
            if ($(e.target).closest('#game-panel, #help-popup, #title-panel').length > 0) return;
            e.preventDefault();
            self._hasMousePressed = true;
        });

        this._canvas_parent.on(self._eventID.click, function (e) {
            e.preventDefault();
            if ($(e.target).closest('#game-panel, #help-popup, #title-panel').length > 0) return;
            self._viewer.objects_props.camera.movements.pan = false;
            if (self._mouseMoveDrag || self._hasMousePressed) return;
            self._minesweeper.play(self._last_hover_face, true, self._viewer);
            e.stopPropagation();
        });

        this._canvas_parent.on(self._eventID.mouseup, function (e) {
            if ($(e.target).closest('#game-panel, #help-popup, #title-panel').length > 0) return;
            e.preventDefault();
            self._hasMousePressed = false;
            self._mouseMoveDrag = false;

            let rightClick = function () {
                self._viewer.objects_props.camera.movements.rotate = false;
                if (self._mouseMoveDrag || self._hasMousePressed) return;
                self._minesweeper.play(self._last_hover_face, false, self._viewer);
                e.stopPropagation();
                self._viewer.objects_props.camera.movements.pan = false;
            }

            if (e.which === 1) {
                self._viewer.objects_props.camera.movements.rotate = false;
            }
            if (e.which === 3) {
                rightClick();
            }
        });

        app_dom.window.on(self._eventID.windowmousemove, function (e) {
            self._mouseMoveDrag = self._hasMousePressed && true;

            if (self._mouseMoveDrag && !self._viewer.objects_props.camera.movements.rotate && e.which === 1) {
                if (is_null_undf(self._last_hover_face)) {
                    self._viewer.objects_props.camera.movements.rotate = true;
                    return;
                }
                setTimeout(function () {
                    self._viewer.objects_props.camera.movements.rotate = true;
                }, 100);
                return;
            }

            if (not_null_undf(self._last_hover_face) && self._mouseMoveDrag && !self._viewer.objects_props.camera.movements.pan && e.which === 3) {
                setTimeout(function () {
                    self._viewer.objects_props.camera.movements.pan = true;
                }, 120);
                return;
            }

            if (self._mouseMoveDrag) self._faceHover(null);
            self._mouseHandler(e);
        });

        this._canvas_parent.on(self._eventID.keydown, function (e) {
            e.preventDefault();
            e.stopPropagation();
            self._hasKeyPressed = true;

            if (e.altKey && self._altevents) {
                switch (e.which) {
                    case 49: self._viewer.toggle_gui(); break;
                    case 50: self._viewer.toggle_fps_meter(); break;
                    case 51: self._viewer.load_next_fps_info(); break;
                    case 52: self._viewer.show_renderer_info(); break;
                    case 53: self._viewer.toggle_camera_target(); break;
                    case 54: self._viewer.toggle_planes(); break;
                    case 55: self._viewer.toggle_world_limits(); break;
                    case 56: self._viewer.toggle_axis(); break;
                    case 57: self._viewer.toggle_grid(); break;
                    default: break;
                }
                return;
            }

            switch (e.which) {
                case 87: self._viewer.objects_props.camera.movements.forward = true; break;
                case 83: self._viewer.objects_props.camera.movements.backward = true; break;
                case 65: self._viewer.objects_props.camera.movements.left = true; break;
                case 68: self._viewer.objects_props.camera.movements.right = true; break;
                case 73: self._viewer.objects_props.camera.movements.planeforward = true; break;
                case 75: self._viewer.objects_props.camera.movements.planebackward = true; break;
                case 74: self._viewer.objects_props.camera.movements.left = true; break;
                case 76: self._viewer.objects_props.camera.movements.right = true; break;
                case 38: self._viewer.objects_props.camera.movements.angleup = true; break;
                case 40: self._viewer.objects_props.camera.movements.angledown = true; break;
                case 37: self._viewer.objects_props.camera.movements.angleleft = true; break;
                case 39: self._viewer.objects_props.camera.movements.angleright = true; break;
                case 81: self._viewer.objects_props.camera.movements.zup = true; break;
                case 69: self._viewer.objects_props.camera.movements.zdown = true; break;
                case 82: self._viewer.reset_camera(); break;
                case 16: self._viewer.objects_props.camera.movements.zup = true; break;
                case 32: self._viewer.objects_props.camera.movements.zdown = true; break;
                case 17: return;
                case 70: // F key for flagging
                    if (self._last_hover_face) {
                        self._minesweeper.play(self._last_hover_face, false, self._viewer);
                    }
                    return;
                default: break;
            }

            self._faceHover(null);
            self._viewer.objects_props.camera.movements.pan = false;
            self._viewer.objects_props.camera.movements.rotate = true;
        });

        this._canvas_parent.on(self._eventID.keyup, function (e) {
            e.preventDefault();
            e.stopPropagation();
            self._hasKeyPressed = false;

            switch (e.which) {
                case 87: self._viewer.objects_props.camera.movements.forward = false; break;
                case 83: self._viewer.objects_props.camera.movements.backward = false; break;
                case 65: self._viewer.objects_props.camera.movements.left = false; break;
                case 68: self._viewer.objects_props.camera.movements.right = false; break;
                case 73: self._viewer.objects_props.camera.movements.planeforward = false; break;
                case 75: self._viewer.objects_props.camera.movements.planebackward = false; break;
                case 74: self._viewer.objects_props.camera.movements.left = false; break;
                case 76: self._viewer.objects_props.camera.movements.right = false; break;
                case 38: self._viewer.objects_props.camera.movements.angleup = false; break;
                case 40: self._viewer.objects_props.camera.movements.angledown = false; break;
                case 37: self._viewer.objects_props.camera.movements.angleleft = false; break;
                case 39: self._viewer.objects_props.camera.movements.angleright = false; break;
                case 81: self._viewer.objects_props.camera.movements.zup = false; break;
                case 69: self._viewer.objects_props.camera.movements.zdown = false; break;
                case 16: self._viewer.objects_props.camera.movements.zup = false; break;
                case 32: self._viewer.objects_props.camera.movements.zdown = false; break;
                case 17:
                    self._viewer.objects_props.camera.facetarget.x = 0;
                    self._viewer.objects_props.camera.facetarget.y = 0;
                    self._viewer.objects_props.camera.facetarget.z = 0;
                    break;
                default: break;
            }
        });

        this._viewer.three_resize(true);
    };

    this._mouseHandler = function (e) {
        if (self._hasMousePressed || self._hasKeyPressed || !self._hasMouseOver || self._viewer.camera_is_moving()) {
            self._viewer.objects_props.tooltip.obj.css('display', 'none');
            return;
        }

        let $offset = self._canvas_parent.offset();
        let $wh = self._canvas_parent.innerHeight();
        let $ww = self._canvas_parent.innerWidth();
        let $x = e.clientX - $offset.left + app_dom.window.scrollLeft();
        let $y = e.clientY - $offset.top + app_dom.window.scrollTop();
        let $tx = 0, $ty = 0, $contentw = 0;
        let $show = ($x >= 0 && $x <= $ww) && ($y >= 0 && $y <= $wh);

        self._mouse.inside = $show;
        self._mouse.x = (($x / $ww) * 2) - 1;
        self._mouse.y = (-($y / $wh) * 2) + 1;

        self._raycaster.setFromCamera(self._mouse, self._three_camera);
        let intersects = self._raycaster.intersectObjects(self._scene.children, false);

        if (is_null_undf(intersects) || intersects.length === 0) {
            $show = false;
            self._faceHover(null);
        } else {
            let faceID = '';
            let $content = '';

            for (let i = 0; i < self._viewer.objects_props.tooltip.modes.length; i += 1) {
                faceID += self._viewer.objects_props.tooltip.modes[i](intersects);
            }

            let $face = parseInt(faceID, 10);
            if (!isNaN($face)) {
                let faces = this._volume.get_faces();
                if ($face >= 0 && $face < faces.length) $content = this._faceMouseHandler(faces[$face]);
            } else {
                this._faceHover(null);
            }

            self._viewer.objects_props.tooltip.obj.html($content);

            if ($content === '' && self._viewer.objects_props.tooltip.ignoreEmpty) {
                $show = false;
            } else {
                $contentw = self._viewer.objects_props.tooltip.obj.outerWidth();

                if ($contentw !== 0 && ($contentw + e.clientX + self._viewer.objects_props.tooltip.left + app_dom.window.scrollLeft()) > app_dom.window.width()) {
                    self._viewer.objects_props.tooltip.obj.addClass('tooltip-left');
                    self._viewer.objects_props.tooltip.obj.removeClass('tooltip-right');
                    $ty = e.clientY + self._viewer.objects_props.tooltip.top + app_dom.window.scrollTop();
                    $tx = e.clientX - self._viewer.objects_props.tooltip.left + app_dom.window.scrollLeft() - $contentw;
                } else {
                    self._viewer.objects_props.tooltip.obj.addClass('tooltip-right');
                    self._viewer.objects_props.tooltip.obj.removeClass('tooltip-left');
                    let $wwidth = app_dom.window.width();
                    let $mnwidth = app_dom.root.outerWidth();
                    $tx = $x + self._viewer.objects_props.tooltip.left + $offset.left;
                    if ($wwidth > $mnwidth) {
                        $tx -= ($wwidth - $mnwidth) / 2;
                    }
                    $ty = e.clientY + self._viewer.objects_props.tooltip.top + app_dom.window.scrollTop();
                }
            }
        }

        self._viewer.objects_props.tooltip.obj.css({
            display: $show ? 'block' : 'none',
            left: $tx,
            top: $ty,
        });
    };

    this._faceMouseHandler = function (face) {
        this._faceHover(face);
        return '';
    };

    this._faceHover = function (face) {
        if (is_null_undf(face) && is_null_undf(self._last_hover_face)) return;
        if (is_null_undf(face) && not_null_undf(self._last_hover_face) || not_null_undf(face) && not_null_undf(self._last_hover_face) && !face.equals(self._last_hover_face)) {
            let $mesh = self._last_hover_face.get_mesh();
            if (self._last_hover_face.is_played()) {
                $mesh.material.emissive = self._viewer.palette.face_unhover_played;
            } else {
                $mesh.material.emissive = self._viewer.palette.face_unhover_unplayed;
            }

            self._last_hover_face = null;
            self._viewer.objects_props.camera.facetarget.nullface = true;
            self._viewer.objects_props.camera.facetarget.x = 0;
            self._viewer.objects_props.camera.facetarget.y = 0;
            self._viewer.objects_props.camera.facetarget.z = 0;
            if (is_null_undf(face)) {
                this._viewer.render();
                return;
            }
        }
        if (!face.is_enabled()) return;
        let $mesh = face.get_mesh();
        if (face.is_played()) {
            $mesh.material.emissive = self._viewer.palette.face_hover_played;
        } else {
            $mesh.material.emissive = self._viewer.palette.face_hover_unplayed;
        }
        self._last_hover_face = face;
        let center = face.get_center_coords();
        self._viewer.objects_props.camera.facetarget.x = center.x;
        self._viewer.objects_props.camera.facetarget.y = center.y;
        self._viewer.objects_props.camera.facetarget.z = center.z;
        this._viewer.render();
    };
}
