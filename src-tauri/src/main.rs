use std::net::{TcpListener, TcpStream};
use std::path::PathBuf;
use std::process::{Child, Command};
use std::sync::Mutex;
use std::thread::sleep;
use std::time::{Duration, Instant};

use tauri::{Manager, RunEvent, WebviewUrl, WebviewWindowBuilder};

/// Proceso de Node que sirve la interfaz y la API; se cierra al salir de la app.
struct Server(Mutex<Option<Child>>);

/// Puerto libre en loopback.
fn free_port() -> std::io::Result<u16> {
    Ok(TcpListener::bind("127.0.0.1:0")?.local_addr()?.port())
}

/// Quita el prefijo `\\?\` de Windows: Node no acepta rutas con ese formato como script.
fn plain_path(path: PathBuf) -> PathBuf {
    let text = path.to_string_lossy();
    match text.strip_prefix(r"\\?\") {
        Some(rest) => PathBuf::from(rest),
        None => path,
    }
}

fn wait_until_ready(port: u16) -> bool {
    let deadline = Instant::now() + Duration::from_secs(15);
    while Instant::now() < deadline {
        if TcpStream::connect(("127.0.0.1", port)).is_ok() {
            return true;
        }
        sleep(Duration::from_millis(100));
    }
    false
}

fn main() {
    tauri::Builder::default()
        .setup(|app| {
            let app_dir = plain_path(app.path().resource_dir()?.join("app"));
            let node_name = if cfg!(windows) { "node.exe" } else { "node" };
            let port = free_port()?;

            let child = Command::new(app_dir.join(node_name))
                .arg(app_dir.join("server.mjs"))
                .env("PORT", port.to_string())
                .env("BIBLE_ROOT", &app_dir)
                .spawn()?;
            app.manage(Server(Mutex::new(Some(child))));

            if !wait_until_ready(port) {
                return Err("El servidor local no arrancó a tiempo".into());
            }

            let url = format!("http://127.0.0.1:{port}/index.html").parse()?;
            WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title("Biblia 6000")
                .inner_size(1280.0, 860.0)
                .min_inner_size(900.0, 600.0)
                .build()?;
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error al construir la aplicación")
        .run(|app, event| {
            if let RunEvent::Exit = event {
                if let Some(server) = app.try_state::<Server>() {
                    if let Some(mut child) = server.0.lock().unwrap().take() {
                        let _ = child.kill();
                    }
                }
            }
        });
}
