"use strict";

let cfg_app_theme = 'default';
let cfg_popup_theme = 'material';
const show_console_total_messages = true;
const cfg_cookie_expire_days = 14;
const cfg_cookie_session_id = 'b5435bSr1';
const cfg_cookie_local = false;
const cfg_total_console_messages_until_wipe = 1000;
const cfg_max_time_loading_layer = 60;
const cfg_init_loading_layer_after = 150;

const lang = {
    "menu_new_game": "New Game",
    "game_back_to_menu": "Menu",
    "game_reset": "Reset",
    "game_over": "Game Over!",
    "game_won_title": "You Won!",
    "game_won_content": "Level finished in {0} seconds",
    "start_new_game": "Do you want to start a new game?",
    "leave_game_title": "Leave Game",
    "leave_game_confirm": "Are you sure?",
    "reset_game_title": "Reset Game",
    "reset_game_confirm": "Are you sure?",
    "error_message": "Error",
    "new_game_bad_volume": "The generated figure cannot be played, try again",
    "answer_ok": "Ok",
    "answer_yes": "Yes",
    "answer_no": "No",
    "close_message": "Close",
    "mines_placed": "Placed {0} mines on volume ({1}%)",
    "mines_detected_double_lclick": "Detected double click in {0} seconds",
    "game_checking_win_condition": "Checking win condition",
    "game_finished": "Game finished in {0} seconds",
    "load_menu": "Loading main menu",
    "load_ui": "Loading UI",
    "reset_ui": "UI reset",
    "reset_menu": "Deleted menu",
    "reset_game": "Game reset",
    "init_app": "Initializing application",
    "loading_theme": "Loading theme <{0}>",
    "generator_start": "Generator <{0}> started",
    "generator_finished": "Geometry generated in {0} seconds. Faces: {1}. Vertices: {4}. Deleted faces: {2}. Duplicated vertices: {3}",
    "generator_order_exceeded": "Generator order {0} exceeded max {1}",
    "check_window_size_title": "Too small!",
    "check_window_size_info": "Your device screen {0}x{1} is too small for this application (Min required {2}x{3})",
    "init_themes": "Initializing theme",
    "popup_theme_error_load": "Error loading popup theme",
    "dialog_error_button_function_null": "Button {0} function is null",
    "dialog_form_submit_null": "Form submit function is null",
    "dialog_form_cancel": "Cancel",
    "dialog_form_send": "Send",
    "dialog_last_closed_equal_opened": "Last popup closed equals opened",
    "dialog_popup_created": "Popup created: {0}",
    "app_dialog_unknown_size": "Unknown dialog size: {0}",
    "reset_view": "Reset view",
    "load_view": "Loading view",
    "viewer_gui_export_light_title": "Light Settings",
    "viewer_gui_ambientlight": "Ambient Light",
    "viewer_gui_cameralight": "Camera Light",
    "viewer_gui_light": "Light",
    "viewer_gui_fog": "Fog",
    "viewer_gui_camera": "Camera"
};

const cfg_reload_alert_onclose = false;
