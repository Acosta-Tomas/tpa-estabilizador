# TFI - Simulación de un estabilizador de tensión

## Enlaces de acceso público

- **Simulador web:** [abrir la simulación](https://acosta-tomas.github.io/tpa-estabilizador/).
- **Código fuente:** [repositorio público en GitHub](https://github.com/Acosta-Tomas/tpa-estabilizador).
- **Documento del trabajo:** [abrir la versión disponible](https://acosta-tomas.github.io/tpa-estabilizador/documento/).

El simulador y el código son de acceso público, sin inicio de sesión ni solicitud de permisos.

## Usar el simulador en la web

**Recursos necesarios:** una computadora con navegador actualizado y conexión a Internet.

1. Abrir el enlace del simulador y entrar a **Controles** si el panel no está visible.
2. La simulación comienza a correr a **220 V**. Elegir las acciones **P, I y D** y aplicar un **escalón sostenido**, una **rampa** de 1–10 s o un **pulso** de 0,1–10 s. Los gráficos muestran los últimos 20 segundos.
3. En **Corte por tensión**, ajustar el umbral y la demora de baja y alta. Usar **Pausar / Continuar** o **Reiniciar** para controlar la simulación. Un corte deja la salida en 0 V y exige reiniciar; cambiar P/I/D también reinicia. **Cómo se calcula esta simulación** explica el modelo y los valores adoptados.

## Ejecutar en local (opcional)

**Recursos necesarios:** Windows, macOS, Linux o WSL2; Node.js 24 LTS con npm; conexión a Internet para instalar las dependencias. El mínimo de Node declarado por el proyecto es 22.23.4. Git es opcional si se descarga el código como ZIP.

Si falta Node, usar el [instalador oficial para Windows o macOS](https://nodejs.org/en/download), o la [guía de nvm para Linux y WSL2](https://github.com/nvm-sh/nvm#installing-and-updating) e instalar Node 24. npm viene incluido. En WSL2, instalar y ejecutar todo dentro de Linux. Para instalar WSL2, seguir la [guía oficial de Microsoft](https://learn.microsoft.com/en-us/windows/wsl/install).

Comprobar la instalación:

```sh
node --version
npm --version
```

Con Git instalado, descargar el proyecto y ejecutar:

```sh
git clone https://github.com/Acosta-Tomas/tpa-estabilizador.git
cd tpa-estabilizador
npm ci
npm run dev -- --background --host 127.0.0.1
```

También se puede usar **Code > Download ZIP**, extraer el archivo y abrir una terminal en la carpeta que contiene `package.json`. Desde allí ejecutar los dos comandos que comienzan con `npm`.

Abrir <http://127.0.0.1:4321/tpa-estabilizador/> o la dirección indicada por Astro si utiliza otro puerto. El documento se abre desde el enlace **Trabajo práctico** del panel.

Para detener el servidor:

```sh
npm run astro -- dev stop
```

Si PowerShell bloquea `npm.ps1`, reemplazar `npm` por `npm.cmd` en los comandos. Para consultar el estado o los registros, ejecutar `npm run astro -- dev status` o `npm run astro -- dev logs`.
