use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;
use serde::{Deserialize, Serialize};
use zip::write::FileOptions;
use indexmap::IndexMap;
use std::{
    fs::{self, File},
    io::Write,
    path::Path,
};

use std::path::PathBuf;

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
    build_cassette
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

#[tauri::command]
async fn build_cassette(payload: BuildPayload) -> Result<String, String> {
//     let base_dir = std::env::temp_dir().join(&payload.appName);
    let base_dir: PathBuf = dirs::document_dir()
            .ok_or("Could not find Documents directory")?
            .join("cassette-builder")
            .join(&payload.appName);

    // clean previous temp
    if base_dir.exists() {
        fs::remove_dir_all(&base_dir).map_err(|e| e.to_string())?;
    }

    fs::create_dir_all(base_dir.join("bin")).map_err(|e| e.to_string())?;

    // 1️⃣ Copy executable
    let exe_name = Path::new(&payload.mainFilePath)
        .file_name()
        .unwrap()
        .to_string_lossy()
        .to_string();

    fs::copy(
        &payload.mainFilePath,
        base_dir.join("bin").join(&exe_name),
    )
    .map_err(|e| e.to_string())?;

    // 2️⃣ Create manifest.yaml
    let manifest_content = format!(
        r#"name: {}
        version: {}
        github: {}
        os: {}
        architecture: {:?}
        executable: bin/{}"#,
        payload.appName,
        payload.version,
        payload.githubUrl.unwrap_or_default(),
        payload.os.unwrap_or_default(),
        payload.archList,
        exe_name
    );

    fs::write(base_dir.join("manifest.yaml"), manifest_content)
        .map_err(|e| e.to_string())?;

    // 3️⃣ Create schema.yaml

//     let mut schema_map: BTreeMap<String, BTreeMap<String, SchemaArg>> = BTreeMap::new();
    let mut schema_map: IndexMap<String, IndexMap<String, SchemaArg>> = IndexMap::new();

    for section in payload.sections {

//         let mut section_args: BTreeMap<String, SchemaArg> = BTreeMap::new();
        let mut section_args: IndexMap<String, SchemaArg> = IndexMap::new();

        for arg in section.args {

            section_args.insert(
                arg.name.clone(),
                SchemaArg {
                    label: arg.label,
                    arg_type: arg.r#type,
                    arg: arg.arg,
                    required: arg.require,
                    depends: arg.depends,
                    multi: arg.multi, // if supported
                },
            );
        }

        schema_map.insert(section.name.clone(), section_args);
    }

    let yaml = serde_yaml::to_string(&schema_map)
        .map_err(|e| e.to_string())?;

    fs::write(base_dir.join("schema.yaml"), yaml)
        .map_err(|e| e.to_string())?;

    // 4️⃣ Zip to .cassette

    let out_dir = dirs::document_dir()
        .ok_or("Could not find Documents directory")?
        .join("cassette-builder");

    fs::create_dir_all(&out_dir).map_err(|e| e.to_string())?;

    let output_path = out_dir.join(format!("{}.cassette", payload.appName));

//     let output_path = std::env::current_dir()
//         .unwrap()
//         .join(format!("{}.cassette", payload.appName));

    let file = File::create(&output_path).map_err(|e| e.to_string())?;
    let mut zip = zip::ZipWriter::new(file);
    let options = FileOptions::default();

    for entry in walkdir::WalkDir::new(&base_dir) {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        let name = path.strip_prefix(&base_dir).unwrap();

        if path.is_file() {
            zip.start_file(name.to_string_lossy(), options)
                .map_err(|e| e.to_string())?;

            let bytes = fs::read(path).map_err(|e| e.to_string())?;
            zip.write_all(&bytes).map_err(|e| e.to_string())?;
        }
    }

    zip.finish().map_err(|e| e.to_string())?;

    Ok(output_path.to_string_lossy().to_string())
}

#[derive(Debug, Deserialize)]
pub struct BuildPayload {
    pub appName: String,
    pub version: String,
    pub githubUrl: Option<String>,
    pub os: Option<String>,
    pub archList: Vec<String>,
    pub mainFilePath: String,
    pub sections: Vec<Section>,
}

#[derive(Debug, Deserialize)]
pub struct Argument {
    pub name: String,
    pub label: String,

    #[serde(rename = "type")]
    pub r#type: String,

    #[serde(rename = "value")]   // ✅ map value → arg
    pub arg: String,

    pub require: Option<bool>,
    pub depends: Option<String>,
    pub multi: Option<bool>,
}

#[derive(Debug, Deserialize)]
pub struct Section {
    pub name: String,
    pub args: Vec<Argument>,
}


#[derive(Serialize)]
struct SchemaArg {
    label: String,

    #[serde(rename = "type")]
    arg_type: String,

    arg: String,

    #[serde(skip_serializing_if = "Option::is_none")]
    required: Option<bool>,

    #[serde(skip_serializing_if = "Option::is_none")]
    depends: Option<String>,

    #[serde(skip_serializing_if = "Option::is_none")]
    multi: Option<bool>,
}