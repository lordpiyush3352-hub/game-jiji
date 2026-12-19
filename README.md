# SHADOW CLASH: MULTIVERSE — Browser Prototype 0.1

A browser-based 3D fighting game prototype built with Vite and Three.js.

## Play locally
1. Install Node.js 20+.
2. Extract this project and open its folder in a terminal.
3. Run `npm install`
4. Run `npm run dev`
5. Open the localhost URL shown by Vite.

## Publish online with GitHub Pages
1. Create a GitHub repository named `shadow-clash`.
2. Upload all files and folders from this project to the repository root.
3. Push/commit the files to the `main` branch.
4. In GitHub, open **Settings → Pages**.
5. Under **Build and deployment**, select **GitHub Actions**.
6. Open the **Actions** tab and wait for **Deploy SHADOW CLASH to GitHub Pages** to finish.
7. Your public game URL will appear in **Settings → Pages**.

The included workflow builds the Vite project and deploys the `dist` folder whenever you push to `main`.

## Controls
- A / D or Left / Right: move
- J: punch
- K: kick
- L: special attack (requires 35 meter)
- Space: block
- Pause button: pause / resume

Touch screens have on-screen controls.

## Prototype features
- Procedurally assembled original 3D placeholder fighters
- Arena, lighting, health/meter HUD
- Basic player combat and CPU opponent
- Win/lose state, timer, rematch
- Responsive layout and touch controls

## Next milestones
1. Replace placeholder geometry with custom rigged GLB characters.
2. Add animation state machine, hit reactions, combo windows and better hitboxes.
3. Add character select, skins and original alien-inspired transformation forms.
4. Add sound, music, impact camera shake and cinematic finishers.
5. Add story mode and save progression.

Character names and designs in this prototype are original placeholders. Use original designs rather than copying protected character assets.
