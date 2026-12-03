# 🛡️ Dota 2 Ability Sound Quiz

Un juego web interactivo de trivia auditiva basado en los efectos de sonido de las habilidades de los héroes de **Dota 2**, desarrollado con **Next.js 16**, **React 19** y **TypeScript**.

En cada partida deberás superar **10 rondas** escuchando el efecto de sonido de una habilidad, analizando su forma de onda en tiempo real y eligiendo la respuesta correcta entre **4 opciones disponibles**.

🔗 **Demo en vivo:** [dota2-ability-sound-quiz.vercel.app](https://dota2-ability-sound-quiz.vercel.app/)

## 🎮 ¿Cómo se juega?

* **Catálogo actual de 20 habilidades:** Selección curada de sonidos icónicos pertenecientes a 20 héroes diferentes de Dota 2.
* **10 rondas por partida:** En cada ronda se elige una habilidad aleatoria (sin repetir dentro de la misma partida) y se reproduce su efecto de sonido.
* **4 opciones múltiples:** Selecciona a qué habilidad pertenece el sonido antes de que termine el tiempo.
* **3 niveles de dificultad:** Cuanto mayor sea la dificultad, más corto será el fragmento de audio reproducido (y su forma de onda):
  * 🟢 **Easy:** `1.0 segundo` (héroes y habilidades populares)
  * 🟡 **Normal:** `0.7 segundos` (todos los héroes del catálogo)
  * 🔴 **Hard:** `0.3 segundos` (incluye habilidades menos comunes)

## 📸 Vistas del juego

| Inicio | Juego |
| :---: | :---: |
| ![Vista de Inicio](./public/screenshots/inicio.png) | ![Vista de Juego](./public/screenshots/juego.png) |
| *Selección de dificultad* | *Reproducción de onda y 4 opciones* |

| Pausa | Resultados |
| :---: | :---: |
| ![Vista de Pausa](./public/screenshots/pausa.png) | ![Vista de Resultados](./public/screenshots/resultados.png) |
| *Menú de pausa durante la partida* | *Puntuación final de las 10 rondas* |


## ✨ Características técnicas

* **Visualización de onda en tiempo real (Waveform):** Decodifica el archivo de audio mediante `OfflineAudioContext` para renderizar las barras de intensidad reales ajustadas a la duración de la dificultad y sincronizadas a 60 FPS con `requestAnimationFrame`.
* **Conteo regresivo con feedback sonoro:** Temporizador de respuesta con alertas generadas mediante Web Audio API (`sounds.ts`).
* **Tolerancia a fallos de red:** Si un clip de audio externo falla al cargar, el sistema lo reemplaza automáticamente por otra habilidad disponible sin interrumpir la partida.

## 🛠️ Stack Tecnológico

* **Framework:** [Next.js 16](https://nextjs.org) (App Router)
* **Librería UI:** [React 19](https://react.dev)
* **Lenguaje:** [TypeScript 5](https://typescriptlang.org)
* **Estilos:** [Tailwind CSS v4](https://tailwindcss.com)
* **Audio:** HTML5 `<audio>` + Web Audio API (`OfflineAudioContext`)

## 📁 Estructura del proyecto

```text
├── app/
│   ├── play/
│   │   └── page.tsx          # Vista principal de la partida
│   ├── result/
│   │   └── page.tsx          # Vista de resultados finales
│   ├── globals.css           # Configuración de estilos y Tailwind CSS
│   ├── layout.tsx            # Layout raíz de la aplicación
│   └── page.tsx              # Pantalla de inicio y selector de dificultad
├── components/
│   ├── GameScreen.tsx        # Lógica de las 10 rondas, reproductor y temporizador
│   ├── HomeScreen.tsx        # Interfaz inicial y selección de dificultad
│   ├── ResultScreen.tsx      # Resumen de puntuación y aciertos
│   └── ScreenFrame.tsx       # Contenedor visual común para las pantallas
├── lib/
│   ├── data.ts               # Catálogo de 20 habilidades de héroes de Dota 2 y sus audios
│   ├── game.ts               # Generación de rondas, 4 opciones y niveles de dificultad
│   ├── sounds.ts             # Efectos de sonido de interfaz (ticks del contador)
│   ├── types.ts              # Definiciones de tipos TypeScript
│   └── waveform.ts           # Análisis de muestras de audio para generar la onda
├── public/                   # Recursos estáticos y capturas de pantalla
├── next.config.ts            # Configuración de Next.js
├── package.json              # Dependencias y scripts
└── tsconfig.json             # Configuración de TypeScript
```

## 🚀 Instalación y uso local

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com
   cd dota2-ability-sound-quiz
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo:**
   ```bash
   npm run dev
   ```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## 📜 Scripts disponibles

* `npm run dev` — Inicia el servidor de desarrollo local.
* `npm run build` — Genera la compilación optimizada para producción.
* `npm run start` — Inicia el servidor en modo producción.
* `npm run lint` — Ejecuta ESLint para revisar la calidad del código.

## 💡 Inspiración


La idea de este proyecto nació a partir del video *"Угадай скилл по звуку"* (Adivina la habilidad por el sonido) publicado en TikTok por **DotaMoments ([@aibabyk](https://www.tiktok.com/@aibabyk))**. 

Puedes ver el video original aquí: [Ver TikTok de inspiración](https://www.tiktok.com/@aibabyk/video/7712097064791969044)

## 👨‍💻 Autor

Desarrollado por **Miguel Zack**

* 🌐 **Portafolio:** [miguelzack.vercel.app](https://miguelzack.vercel.app/)

* 🐙 **GitHub:** [@MiguelZac101](https://github.com/MiguelZac101)


## ⚖️ Aviso Legal

Dota 2 y todos los sonidos, nombres y recursos relacionados son marcas registradas de **Valve Corporation**. Este proyecto es una aplicación hecha por fans sin fines de lucro.
