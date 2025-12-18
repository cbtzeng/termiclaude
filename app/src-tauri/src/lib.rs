mod pty;

use pty::{PtyManager, TerminalSession};
use std::sync::Arc;
use tauri::State;

// Tauri commands for PTY management
#[tauri::command]
async fn create_terminal(
    cwd: Option<String>,
    pty_manager: State<'_, Arc<PtyManager>>,
    app: tauri::AppHandle,
) -> Result<String, String> {
    pty_manager.create_session(cwd, app)
}

#[tauri::command]
async fn write_terminal(
    session_id: String,
    data: String,
    pty_manager: State<'_, Arc<PtyManager>>,
) -> Result<(), String> {
    pty_manager.write_to_session(&session_id, &data)
}

#[tauri::command]
async fn resize_terminal(
    session_id: String,
    rows: u16,
    cols: u16,
    pty_manager: State<'_, Arc<PtyManager>>,
) -> Result<(), String> {
    pty_manager.resize_session(&session_id, rows, cols)
}

#[tauri::command]
async fn close_terminal(
    session_id: String,
    pty_manager: State<'_, Arc<PtyManager>>,
) -> Result<(), String> {
    pty_manager.close_session(&session_id)
}

#[tauri::command]
async fn get_terminal_info(
    session_id: String,
    pty_manager: State<'_, Arc<PtyManager>>,
) -> Result<Option<TerminalSession>, String> {
    Ok(pty_manager.get_session_info(&session_id))
}

#[tauri::command]
async fn list_terminals(pty_manager: State<'_, Arc<PtyManager>>) -> Result<Vec<String>, String> {
    Ok(pty_manager.list_sessions())
}

#[tauri::command]
fn get_home_dir() -> Result<String, String> {
    dirs::home_dir()
        .map(|p| p.to_string_lossy().to_string())
        .ok_or_else(|| "Could not determine home directory".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let pty_manager = Arc::new(PtyManager::new());

    tauri::Builder::default()
        .manage(pty_manager)
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            create_terminal,
            write_terminal,
            resize_terminal,
            close_terminal,
            get_terminal_info,
            list_terminals,
            get_home_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
