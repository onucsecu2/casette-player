use tauri::{command, AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;
use std::process::Command;
use serde::Serialize;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .plugin(tauri_plugin_dialog::init())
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
    pick_directory,
    pick_file,
    detect_runtimes
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}

#[tauri::command]
async fn pick_directory(app: AppHandle) -> Result<Option<String>, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .pick_folder(move |folder| {
            let _ = tx.send(folder.map(|p| p.to_string()));
        });

    rx.await.map_err(|e| e.to_string())
}

#[tauri::command]
async fn pick_file(app: AppHandle) -> Result<Option<String>, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();

    app.dialog()
        .file()
        .pick_file(move |file| {
            let _ = tx.send(file.map(|f| f.to_string()));
        });

    rx.await.map_err(|e| e.to_string())
}

#[derive(Serialize)]
struct RuntimeInfo {
    name: String,
    version: Option<String>,
}

fn detect(cmd: &str, args: &[&str]) -> Option<String> {
    let output = Command::new(cmd).args(args).output().ok()?;

    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);

    let text = if stdout.trim().is_empty() {
        stderr
    } else {
        stdout
    };

    Some(text.trim().to_string())
}

#[tauri::command]
fn detect_runtimes() -> Vec<RuntimeInfo> {
    vec![
        RuntimeInfo {
            name: "python3".into(),
            version: detect("python3", &["--version"]),
        },
        RuntimeInfo {
            name: "node".into(),
            version: detect("node", &["--version"]),
        },
        RuntimeInfo {
            name: "java".into(),
            version: detect("java", &["-version"]),
        },
    ]
}

