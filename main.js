const r = require("raylib");

const WIDTH = 1200;
const HEIGHT = 900;
const MAX_ITERATIONS = 300;

r.SetTraceLogLevel(r.LOG_NONE);
r.InitWindow(WIDTH, HEIGHT, "Mandelbrot Set Explorer");
r.SetTargetFPS(60);

let minReal = -2.5;
let maxReal = 1;
let minImaginary = -1.3125;
let maxImaginary = 1.3125;

const target = r.LoadRenderTexture(WIDTH, HEIGHT);

const getIterations = (real, imaginary) => {
  let a = 0;
  let b = 0;
  let iterations = 0;

  while (a * a + b * b <= 4 && iterations < MAX_ITERATIONS) {
    const newA = a * a - b * b + real;
    const newB = 2 * a * b + imaginary;

    a = newA;
    b = newB;
    iterations++;
  }

  return iterations;
};

const getColor = (iterations) => {
  if (iterations === MAX_ITERATIONS) return r.BLACK;

  const t = iterations / MAX_ITERATIONS;

  return r.Color(
    255 * 9 * (1 - t) * t ** 3,
    255 * 15 * (1 - t) ** 2 * t ** 2,
    255 * 8.5 * (1 - t) ** 3 * t,
    255,
  );
};

const getRealValue = (x) => {
  return minReal + (x / WIDTH) * (maxReal - minReal);
};

const getImaginaryValue = (y) => {
  return maxImaginary - (y / HEIGHT) * (maxImaginary - minImaginary);
};

const renderMandelbrot = () => {
  r.BeginTextureMode(target);

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const real = getRealValue(x);
      const imaginary = getImaginaryValue(y);

      const iterations = getIterations(real, imaginary);

      r.DrawPixel(x, y, getColor(iterations));
    }
  }

  r.EndTextureMode();
};

const zoom = (mouseX, mouseY, factor) => {
  const real = getRealValue(mouseX);
  const imaginary = getImaginaryValue(mouseY);

  minReal = real + (minReal - real) * factor;
  maxReal = real + (maxReal - real) * factor;

  minImaginary = imaginary + (minImaginary - imaginary) * factor;
  maxImaginary = imaginary + (maxImaginary - imaginary) * factor;
};

renderMandelbrot();

while (!r.WindowShouldClose()) {
  const mouse = r.GetMousePosition();

  if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_LEFT)) {
    zoom(mouse.x, mouse.y, 0.5);
    renderMandelbrot();
  }

  if (r.IsMouseButtonPressed(r.MOUSE_BUTTON_RIGHT)) {
    zoom(mouse.x, mouse.y, 2);
    renderMandelbrot();
  }

  r.BeginDrawing();
  r.ClearBackground(r.WHITE);

  r.DrawTexturePro(
    target.texture,
    { x: 0, y: 0, width: WIDTH, height: -HEIGHT },
    { x: 0, y: 0, width: WIDTH, height: HEIGHT },
    { x: 0, y: 0 },
    0,
    r.WHITE,
  );

  r.DrawText(
    "Left click: Zoom In | Right click: Zoom Out",
    10,
    10,
    18,
    r.WHITE,
  );

  r.EndDrawing();
}

r.UnloadRenderTexture(target);
r.CloseWindow();
