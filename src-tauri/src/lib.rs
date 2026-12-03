use serde::{Deserialize, Serialize};
use std::fs;
use std::path::Path;
use std::sync::{Arc, Mutex};
use tauri::menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder};
#[cfg(target_os = "macos")]
use tauri::menu::PredefinedMenuItem;
use tauri::{Emitter, Manager};

#[derive(Debug, Serialize, Deserialize)]
pub struct FileEntryDto {
    pub name: String,
    pub path: String,
    #[serde(rename = "isDirectory")]
    pub is_directory: bool,
    pub children: Vec<FileEntryDto>,
}

#[derive(Default, Clone)]
pub struct PendingFiles(Arc<Mutex<Vec<String>>>);

const IGNORED_NAMES: &[&str] = &[
    "node_modules",
    ".git",
    ".github",
    "target",
    "dist",
    "build",
    ".vite",
    "gen",
    ".DS_Store",
];

const ALLOWED_EXTS: &[&str] = &["md", "markdown", "mdown", "mkdn"];

fn build_tree(dir_path: &Path, current_depth: usize, max_depth: usize) -> Vec<FileEntryDto> {
    if current_depth > max_depth {
        return Vec::new();
    }

    let entries = match fs::read_dir(dir_path) {
        Ok(entries) => entries,
        Err(_) => return Vec::new(),
    };

    let mut result = Vec::new();

    for entry in entries.flatten() {
        let file_name = entry.file_name().to_string_lossy().into_owned();
        if file_name.starts_with('.') || IGNORED_NAMES.contains(&file_name.as_str()) {
            continue;
        }

        let full_path = entry.path().to_string_lossy().into_owned();
        let file_type = match entry.file_type() {
            Ok(ft) => ft,
            Err(_) => continue,
        };

        if file_type.is_dir() {
            let children = if current_depth < max_depth {
                build_tree(&entry.path(), current_depth + 1, max_depth)
            } else {
                Vec::new()
            };
            result.push(FileEntryDto {
                name: file_name,
                path: full_path,
                is_directory: true,
                children,
            });
        } else if file_type.is_file() {
            let ext = entry
                .path()
                .extension()
                .and_then(|e| e.to_str())
                .map(|e| e.to_lowercase())
                .unwrap_or_default();

            if ALLOWED_EXTS.contains(&ext.as_str()) {
                result.push(FileEntryDto {
                    name: file_name,
                    path: full_path,
                    is_directory: false,
                    children: Vec::new(),
                });
            }
        }
    }

    result.sort_by(|a, b| match (a.is_directory, b.is_directory) {
        (true, false) => std::cmp::Ordering::Less,
        (false, true) => std::cmp::Ordering::Greater,
        _ => a.name.to_lowercase().cmp(&b.name.to_lowercase()),
    });

    result
}

#[tauri::command]
fn read_text_file(path: String) -> Result<String, String> {
    let bytes = fs::read(&path).map_err(|e| format!("파일을 읽을 수 없습니다 ({}): {}", path, e))?;
    let slice = if bytes.starts_with(&[0xEF, 0xBB, 0xBF]) {
        &bytes[3..]
    } else {
        &bytes[..]
    };
    match String::from_utf8(slice.to_vec()) {
        Ok(s) => Ok(s),
        Err(_) => Ok(String::from_utf8_lossy(slice).into_owned()),
    }
}

#[tauri::command]
fn read_dir_tree(path: String, max_depth: Option<usize>) -> Result<Vec<FileEntryDto>, String> {
    let p = Path::new(&path);
    if !p.exists() {
        return Err(format!("경로가 존재하지 않습니다: {}", path));
    }
    let depth = max_depth.unwrap_or(3);
    Ok(build_tree(p, 1, depth))
}

#[tauri::command]
fn get_initial_file_path(pending: tauri::State<'_, PendingFiles>) -> Option<String> {
    // 1. Apple Event (RunEvent::Opened) 또는 Pending 목록으로 전달된 파일 확인
    if let Ok(mut files) = pending.0.lock() {
        if let Some(path) = files.pop() {
            return Some(path);
        }
    }

    // 2. CLI arguments (argv)로 전달된 파일이 있는지 확인
    let args: Vec<String> = std::env::args().collect();
    for arg in args.into_iter().skip(1) {
        if !arg.starts_with('-') {
            let p = Path::new(&arg);
            if p.exists() && p.is_file() {
                if let Some(ext) = p.extension().and_then(|e| e.to_str()) {
                    if ALLOWED_EXTS.contains(&ext.to_lowercase().as_str()) {
                        let abs_path = dunce::canonicalize(p)
                            .map(|cp| cp.to_string_lossy().into_owned())
                            .unwrap_or_else(|_| p.to_string_lossy().into_owned());
                        return Some(abs_path);
                    }
                }
            }
        }
    }
    None
}

#[derive(Debug, Serialize, Deserialize)]
pub struct FileMetadataDto {
    pub size: u64,
    #[serde(rename = "mtimeMs")]
    pub mtime_ms: u64,
}

#[tauri::command]
fn get_file_metadata(path: String) -> Result<FileMetadataDto, String> {
    let metadata = fs::metadata(&path).map_err(|e| format!("메타데이터를 읽을 수 없습니다: {}", e))?;
    let size = metadata.len();
    let mtime_ms = metadata
        .modified()
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as u64)
        .unwrap_or(0);
    Ok(FileMetadataDto { size, mtime_ms })
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Hello, {}! You've been greeted from Rust!", name)
}

#[tauri::command]
fn set_window_theme(window: tauri::Window, theme: Option<String>) {
    let t = match theme.as_deref() {
        Some("dark") => Some(tauri::Theme::Dark),
        Some("light") => Some(tauri::Theme::Light),
        _ => None,
    };
    let _ = window.set_theme(t);
}

#[tauri::command]
fn toggle_fullscreen(window: tauri::Window) -> Result<bool, String> {
    let is_fs = window.is_fullscreen().map_err(|e| e.to_string())?;
    window.set_fullscreen(!is_fs).map_err(|e| e.to_string())?;
    Ok(!is_fs)
}

#[tauri::command]
fn print_window(window: tauri::WebviewWindow) -> Result<(), String> {
    window.print().map_err(|e| e.to_string())
}

#[cfg(target_os = "macos")]
fn create_app_menu<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> Result<tauri::menu::Menu<R>, tauri::Error> {
    let app_submenu = SubmenuBuilder::new(app, "MDGlance")
        .about(Some(tauri::menu::AboutMetadata {
            name: Some("MDGlance".to_string()),
            version: Some("v0.1".to_string()),
            short_version: Some("".to_string()),
            authors: Some(vec!["MDGlance Team".to_string()]),
            comments: Some("가볍고 빠른 로컬 Markdown 뷰어".to_string()),
            ..Default::default()
        }))
        .separator()
        .hide()
        .hide_others()
        .show_all()
        .separator()
        .quit()
        .build()?;

    let file_submenu = SubmenuBuilder::new(app, "파일")
        .item(&MenuItemBuilder::with_id("open_file", "파일 열기...").accelerator("CmdOrCtrl+O").build(app)?)
        .item(&MenuItemBuilder::with_id("open_folder", "폴더 열기...").accelerator("CmdOrCtrl+Shift+O").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("print_document", "인쇄 / PDF로 내보내기...").accelerator("CmdOrCtrl+P").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("close_tab", "현재 탭 닫기").accelerator("CmdOrCtrl+W").build(app)?)
        .item(&MenuItemBuilder::with_id("close_all_tabs", "모든 탭 닫기").accelerator("CmdOrCtrl+Shift+W").build(app)?)
        .build()?;

    let edit_submenu = SubmenuBuilder::new(app, "편집")
        .undo()
        .redo()
        .separator()
        .cut()
        .copy()
        .paste()
        .separator()
        .select_all()
        .build()?;

    let view_submenu = SubmenuBuilder::new(app, "보기")
        .item(&MenuItemBuilder::with_id("toggle_sidebar", "파일 탐색기 패널 토글").accelerator("CmdOrCtrl+1").build(app)?)
        .item(&MenuItemBuilder::with_id("toggle_outline", "목차 (Outline) 패널 토글").accelerator("CmdOrCtrl+2").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("toggle_focus", "집중 읽기 모드 (Focus Mode)").accelerator("Alt+Z").build(app)?)
        .fullscreen()
        .separator()
        .item(&MenuItemBuilder::with_id("open_search", "문서 내 검색...").accelerator("CmdOrCtrl+F").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("cycle_theme", "테마 전환").accelerator("CmdOrCtrl+T").build(app)?)
        .build()?;

    let window_submenu = SubmenuBuilder::new(app, "윈도우")
        .minimize()
        .separator()
        .item(&PredefinedMenuItem::bring_all_to_front(app, Some("모두 앞으로 가져오기"))?)
        .build()?;

    let help_submenu = SubmenuBuilder::new(app, "도움말")
        .item(&MenuItemBuilder::with_id("open_help", "MDGlance 사용법 및 단축키 안내").accelerator("F1").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("open_github", "GitHub 저장소 방문").build(app)?)
        .build()?;

    let menu = MenuBuilder::new(app)
        .items(&[
            &app_submenu,
            &file_submenu,
            &edit_submenu,
            &view_submenu,
            &window_submenu,
            &help_submenu,
        ])
        .build()?;

    Ok(menu)
}

#[allow(dead_code)]
#[cfg(not(target_os = "macos"))]
fn create_app_menu<R: tauri::Runtime>(app: &tauri::AppHandle<R>) -> Result<tauri::menu::Menu<R>, tauri::Error> {
    let file_submenu = SubmenuBuilder::new(app, "파일(F)")
        .item(&MenuItemBuilder::with_id("open_file", "파일 열기...").accelerator("CmdOrCtrl+O").build(app)?)
        .item(&MenuItemBuilder::with_id("open_folder", "폴더 열기...").accelerator("CmdOrCtrl+Shift+O").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("print_document", "인쇄 / PDF로 내보내기...").accelerator("CmdOrCtrl+P").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("close_tab", "현재 탭 닫기").accelerator("CmdOrCtrl+W").build(app)?)
        .item(&MenuItemBuilder::with_id("close_all_tabs", "모든 탭 닫기").accelerator("CmdOrCtrl+Shift+W").build(app)?)
        .separator()
        .quit()
        .build()?;

    let view_submenu = SubmenuBuilder::new(app, "보기(V)")
        .item(&MenuItemBuilder::with_id("toggle_sidebar", "파일 탐색기 패널 토글").accelerator("CmdOrCtrl+1").build(app)?)
        .item(&MenuItemBuilder::with_id("toggle_outline", "목차 (Outline) 패널 토글").accelerator("CmdOrCtrl+2").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("toggle_focus", "집중 읽기 모드 (Focus Mode)").accelerator("Alt+Z").build(app)?)
        .fullscreen()
        .separator()
        .item(&MenuItemBuilder::with_id("open_search", "문서 내 검색...").accelerator("CmdOrCtrl+F").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("cycle_theme", "테마 전환").accelerator("CmdOrCtrl+T").build(app)?)
        .build()?;

    let help_submenu = SubmenuBuilder::new(app, "도움말(H)")
        .item(&MenuItemBuilder::with_id("open_help", "MDGlance 사용법 및 단축키 안내").accelerator("F1").build(app)?)
        .separator()
        .item(&MenuItemBuilder::with_id("open_github", "GitHub 저장소 방문").build(app)?)
        .separator()
        .about(Some(tauri::menu::AboutMetadata {
            name: Some("MDGlance".to_string()),
            version: Some("v0.1".to_string()),
            short_version: Some("".to_string()),
            authors: Some(vec!["MDGlance Team".to_string()]),
            comments: Some("가볍고 빠른 로컬 Markdown 뷰어".to_string()),
            ..Default::default()
        }))
        .build()?;

    let menu = MenuBuilder::new(app)
        .items(&[
            &file_submenu,
            &view_submenu,
            &help_submenu,
        ])
        .build()?;

    Ok(menu)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let pending_files = PendingFiles::default();
    #[cfg(target_os = "macos")]
    let pending_for_run = pending_files.clone();

    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .manage(pending_files);

    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, argv, _cwd| {
        for arg in argv.into_iter().skip(1) {
            if !arg.starts_with('-') {
                let p = Path::new(&arg);
                if p.exists() && p.is_file() {
                    if let Some(ext) = p.extension().and_then(|e| e.to_str()) {
                        if ALLOWED_EXTS.contains(&ext.to_lowercase().as_str()) {
                            let abs_path = dunce::canonicalize(p)
                                .map(|cp| cp.to_string_lossy().into_owned())
                                .unwrap_or_else(|_| p.to_string_lossy().into_owned());
                            let _ = app.emit("open-file", &abs_path);
                            break;
                        }
                    }
                }
            }
        }
        if let Some(window) = app.get_webview_window("main") {
            let _ = window.set_focus();
            let _ = window.unminimize();
        }
    }));

    let app = builder
        .setup(|_app| {
            #[cfg(desktop)]
            if let Some(window) = _app.get_webview_window("main") {
                let _ = window.set_theme(Some(tauri::Theme::Dark));
            }

            #[cfg(target_os = "macos")]
            {
                let menu = create_app_menu(_app.handle())?;
                _app.set_menu(menu)?;
            }
            Ok(())
        })
        .on_menu_event(|app, event| {
            let id = event.id().as_ref();
            let _ = app.emit("menu-action", id);
        })
        .invoke_handler(tauri::generate_handler![
            greet,
            read_text_file,
            read_dir_tree,
            get_initial_file_path,
            set_window_theme,
            toggle_fullscreen,
            get_file_metadata,
            print_window
        ])
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    #[allow(unused_variables)]
    app.run(move |app_handle, event| {
        #[cfg(target_os = "macos")]
        if let tauri::RunEvent::Opened { urls } = event {
            for url in urls {
                if let Ok(file_path) = url.to_file_path() {
                    let path_str = file_path.to_string_lossy().to_string();
                    if let Ok(mut pending) = pending_for_run.0.lock() {
                        pending.push(path_str.clone());
                    }
                    let _ = app_handle.emit("open-file", &path_str);
                    if let Some(window) = app_handle.get_webview_window("main") {
                        let _ = window.set_focus();
                    }
                }
            }
        }
    });
}
