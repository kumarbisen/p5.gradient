p5.gradient 3D Addon-Library

An interactive WebGL showcase for `p5.gradient`. It demonstrates animated 3D linear, radial, and conic gradients across spheres, toruses, boxes, and a particle helix.
Features
Four switchable animated scenes.
3D linear, radial, and conic gradient fills.
Gradient strokes on toruses and orbital paths.
A radial-gradient WebGL background.
Multiple color stops per gradient.
Mouse orbit and zoom controls.
No build step required for the browser version.
Requirements
p5.js 2.x. This project pins p5.js 2.3.4 to match the tested setup.
The built `dist/p5.gradient.min.js` file from the p5.gradient repository.
A modern browser with WebGL enabled.
> The addon uses p5.js's `registerAddon()` API. Do not switch this project back to p5.js 1.x. See the [p5.js registerAddon reference](https://p5js.org/reference/p5/registerAddon/).
Run in the p5.js Web Editor
Open the p5.js Web Editor with p5.js 2.3.4.
Open `sketch.js` in this project and copy its full contents into the editor's `sketch.js`.
Open the editor's `index.html` file and make sure these scripts are loaded in this order, before `sketch.js`:
```html
   <script src="https://cdn.jsdelivr.net/npm/p5@2.3.4/lib/p5.js"></script>
   <script src="https://cdn.jsdelivr.net/gh/kumarbisen/p5.gradient@main/dist/p5.gradient.min.js"></script>
   ```
Press Play.
Check the console. You should see a p5 2.x version and:
```text
   p5.gradient API: function
   ```
If the Web Editor does not let you edit `index.html`, use its Sketch → Add File / project file controls if available, or run the project locally using the instructions below. The editor's p5 version selector must remain on 2.x.
Run locally
Option A — simplest: use the included HTML
Download or clone this project.
Open the folder in VS Code.
Start a local static server. For example, with the VS Code Live Server extension, right-click `index.html` and choose Open with Live Server.
Or run:
```bash
   npx serve .
   ```
Open the local URL printed by the server.
The HTML loads p5.js 2.3.4 and the p5.gradient browser build from jsDelivr.
Option B — use your local p5.gradient build
If you have cloned `kumarbisen/p5.gradient`, build the library using the scripts defined in that repository's `package.json`. Then copy the generated `dist/p5.gradient.min.js` into this project's `libs/` folder and change the addon script in `index.html` to:
```html
<script src="./libs/p5.gradient.min.js"></script>
```
Keep the p5.js script before the addon script.
Controls
Input	Action
`1`	Nebula Core
`2`	Prismatic Architecture
`3`	Radial Planetarium
`4`	Conic Helix
`Space`	Pause / resume
`H`	Show / hide help
`R`	Reset camera and animation
Mouse drag	Orbit the 3D camera
Mouse wheel	Zoom
Gradient API used in this demo
3D linear gradient
```js
const g = createLinearGradient(
  -300, -200, -200, // x1, y1, z1
   300,  200,  200  // x2, y2, z2
)
  .colorStop(0, "#ff3864")
  .colorStop(0.5, "#7b2ff7")
  .colorStop(1, "#00c2ff");

fill(g);
```
3D radial gradient
```js
const g = createRadialGradient(
  0, 0, 0, 10,  // first centre and inner radius
  0, 0, 0, 300   // second centre and outer radius (shader distance centre)
)
  .colorStop(0, "#fff7c2")
  .colorStop(0.5, "#ff4f9a")
  .colorStop(1, "#171044");

fill(g);
```
The current 3D shader computes radial distance from the second centre (`x2, y2, z2`) and maps it between `r1` and `r2`. The first centre is part of the API coordinate data, but the current shader's radial-distance calculation uses the second centre.
3D conic gradient
```js
const g = createConicGradient(
  45,  // angle in degrees
  0, 0, 0 // x, y, z centre
)
  .colorStop(0, "#ff006e")
  .colorStop(0.5, "#00bbf9")
  .colorStop(1, "#ff006e");

fill(g);
```
Gradient stroke and background
```js
stroke(g);
strokeWeight(3);
torus(200, 4);

background(g);
```
Project structure
```text
nebula-p5-gradient-lab/
├── index.html
├── sketch.js
├── style.css
└── README.md
```
Troubleshooting
`createLinearGradient is not defined`
Confirm p5.js 2.x is loaded.
Confirm the p5.gradient script URL is valid and loads successfully.
Ensure p5.js loads before p5.gradient.
Refresh the page after changing the editor's p5 version.
`p5.gradient API: undefined`
Open the browser console and Network tab. Check that `p5.gradient.min.js` did not return a 404 or another loading error. The addon must register before the sketch is created.
Black canvas or WebGL errors
Try a current Chrome, Firefox, or Edge browser.
Enable hardware acceleration.
Update your graphics driver.
Close other GPU-heavy tabs.
Reduce the particle count in `drawConicHelix()` or `drawStars()` if performance is poor.
The editor runs an older p5.js version
Use the version selector or open the editor using the pinned p5.js 2.3.4 editor URL.
Notes
This is a visual demonstration of the current `p5.gradient` API and shader implementation, not a benchmark.
The demo uses WebGL (`WEBGL`) for its 3D scenes.
The browser build is loaded from the `main` branch CDN URL. For reproducible releases, pin the addon URL to a tagged version once you publish one.
License
Use the same license as the `p5.gradient` project unless you intentionally choose a different license for this example project.
