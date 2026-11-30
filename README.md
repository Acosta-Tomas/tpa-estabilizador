# Cómo ejecutar el proyecto en local

Esta guía permite instalar lo necesario y abrir la simulación en una computadora con Windows, macOS, Linux o WSL2.

## 1. Qué necesitás

- **Node.js 24 LTS**, recomendado para este proyecto. El mínimo declarado es Node.js **22.23.4**.
- **npm**, incluido al instalar Node.js con los métodos de esta guía.
- Un navegador actualizado.
- Conexión a Internet para descargar el proyecto e instalar sus dependencias.
- **Git es opcional**: también podés descargar el proyecto como ZIP.

Elegí un entorno para trabajar y usá su terminal:

| Entorno | Terminal |
| --- | --- |
| Windows | PowerShell o Windows Terminal con PowerShell |
| macOS | Terminal |
| Linux | Terminal de la distribución |
| WSL2 | Terminal de Ubuntu u otra distribución instalada en WSL |

## 2. Comprobar Node.js y npm

En la terminal del entorno elegido, ejecutar:

```sh
node --version
npm --version
```

El primer comando debe mostrar una versión compatible, preferentemente `v24.x.x`; el segundo, un número de versión de npm. Si ambos funcionan y Node cumple el requisito, continuar con el paso 4.

Si algún comando no se reconoce o Node es demasiado antiguo, seguir la instalación correspondiente.

## 3. Instalar lo que falte

### Windows

1. Abrir la [descarga oficial de Node.js](https://nodejs.org/en/download).
2. Seleccionar **Node.js 24 LTS**, **Windows** y el instalador **`.msi`**. Elegir la arquitectura del equipo: normalmente x64; ARM64 para equipos con procesador ARM.
3. Ejecutar el instalador y conservar la instalación de npm y la opción de agregar Node al `PATH`.
4. Cerrar la terminal, abrir una nueva y repetir los comandos del paso 2.

Si PowerShell muestra que `npm.ps1` no se puede ejecutar, usar `npm.cmd` en lugar de `npm` en los comandos de esta guía. Por ejemplo:

```powershell
npm.cmd --version
npm.cmd ci
npm.cmd run dev -- --background --host 127.0.0.1
```

### macOS

1. Abrir la [descarga oficial de Node.js](https://nodejs.org/en/download).
2. Seleccionar **Node.js 24 LTS**, **macOS** y el instalador **`.pkg`**. Elegir ARM64 para Apple Silicon o x64 para Intel.
3. Completar la instalación, que incluye npm.
4. Cerrar Terminal, abrirla nuevamente y repetir los comandos del paso 2.

### Linux

Se puede instalar Node mediante [nvm, siguiendo su guía oficial](https://github.com/nvm-sh/nvm#installing-and-updating). Los comandos siguientes usan Bash y sirven también dentro de Ubuntu en WSL2.

Comprobar que esté disponible curl:

```bash
curl --version
```

Si falta, en Ubuntu o Debian instalarlo con:

```bash
sudo apt update
sudo apt install -y curl ca-certificates
```

En otras distribuciones, instalar `curl` y los certificados con su gestor de paquetes antes de continuar.

Instalar nvm desde el proyecto oficial:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.41.0/install.sh | bash
```

Cerrar y volver a abrir la terminal. Después ejecutar:

```bash
command -v nvm
nvm install 24
nvm use 24
nvm alias default 24
node --version
npm --version
```

`command -v nvm` debe mostrar `nvm`. Si no aparece después de abrir una terminal nueva, consultar la sección de instalación de la guía oficial antes de continuar.

### WSL2 en Windows

WSL2 es una opción para trabajar desde Linux dentro de Windows. Si elegiste Windows nativo y ya instalaste Node allí, continuar con el paso 4.

En **PowerShell**, comprobar las distribuciones instaladas:

```powershell
wsl --list --verbose
```

La distribución que vayas a usar debe mostrar `2` en la columna `VERSION`.

Si WSL todavía no está instalado, abrir PowerShell **como administrador** y ejecutar:

```powershell
wsl --install -d Ubuntu
```

Reiniciar Windows si lo solicita. Abrir Ubuntu y completar la creación del usuario y la contraseña. El procedimiento está explicado en la [guía oficial de Microsoft](https://learn.microsoft.com/en-us/windows/wsl/install).

Si una distribución existente muestra versión 1, convertirla desde PowerShell. Usar su nombre exacto, tal como aparece en la lista; por ejemplo:

```powershell
wsl --set-version Ubuntu 2
```

Después, **dentro de la terminal de Ubuntu**, instalar Node y npm siguiendo la sección Linux de esta guía. La instalación de Node en Windows y la de WSL son independientes.

Guardar el proyecto dentro de la carpeta personal de Linux, por ejemplo `~/repos/tpa-estabilizador`. Instalar sus dependencias desde WSL; si se cambia entre Windows y WSL, volver a ejecutar `npm ci` en el entorno elegido para recrear `node_modules`.

## 4. Obtener el proyecto

### Descargar ZIP

1. Abrir el [repositorio del proyecto](https://github.com/Acosta-Tomas/tpa-estabilizador).
2. Elegir **Code → Download ZIP** y extraerlo.
3. Abrir una terminal en la carpeta extraída que contiene **`package.json`** y **`package-lock.json`**. Si es necesario, entrar con `cd`, reemplazando la ruta del ejemplo:

```sh
cd "ruta/a/la/carpeta/del/proyecto"
```

Si el repositorio es privado, se necesita una cuenta de GitHub con acceso para descargarlo.

### Clonar con Git

Si ya tenés Git instalado, comprobarlo con:

```sh
git --version
```

Desde la carpeta donde quieras guardar el proyecto, ejecutar:

```sh
git clone https://github.com/Acosta-Tomas/tpa-estabilizador.git
cd tpa-estabilizador
```

Si Git no está instalado, usar la descarga ZIP de la sección anterior.

## 5. Instalar las dependencias

Desde la carpeta que contiene `package.json`, ejecutar:

```sh
npm ci
```

Esperar a que termine correctamente. Este comando instala las versiones guardadas en `package-lock.json` y crea la carpeta `node_modules`.

## 6. Iniciar la web

Desde esa misma carpeta, ejecutar:

```sh
npm run dev -- --background --host 127.0.0.1
```

El servidor queda en segundo plano. Abrir en el navegador la dirección que indique Astro; normalmente:

- **Simulación:** <http://127.0.0.1:4321/tpa-estabilizador/>
- **Documento:** <http://127.0.0.1:4321/tpa-estabilizador/documento/>

El prefijo `/tpa-estabilizador/` forma parte de la ruta configurada. Si Astro indica otro puerto porque 4321 está ocupado, usar ese puerto en ambas direcciones.

En WSL2 se pueden abrir esas direcciones desde el navegador de Windows.

## 7. Consultar, detener y volver a iniciar

Comprobar si el servidor está activo:

```sh
npm run astro -- dev status
```

Consultar sus registros:

```sh
npm run astro -- dev logs
```

Detenerlo:

```sh
npm run astro -- dev stop
```

Para usarlo otro día, abrir una terminal en la carpeta del proyecto y repetir el comando del paso 6. Las dependencias se instalan la primera vez y cuando cambia `package-lock.json` o se cambia de entorno.

## Si algo no funciona

| Mensaje o situación | Qué comprobar |
| --- | --- |
| `node` o `npm` no se reconoce | Instalar Node en el entorno elegido y abrir una terminal nueva. |
| PowerShell bloquea `npm.ps1` | Usar `npm.cmd` en lugar de `npm`. |
| `EBADENGINE` o versión de Node incompatible | Comprobar `node --version` e instalar Node 24 LTS. |
| No se encuentra `package.json` | Entrar a la carpeta correcta antes de ejecutar los comandos. |
| Falta `package-lock.json` | Comprobar que se descargó o clonó el proyecto completo. |
| El navegador no abre la web | Consultar `dev status`, revisar `dev logs` y usar la dirección completa indicada por Astro. |
