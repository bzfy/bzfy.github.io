(() => {
  // Each ridge is a cross-section of the same height field. Paint the far
  // sections first so nearer ridges hide the lines below them.
  const scenes = [
    [[.17, .45, .137, .32, 58], [.37, .30, .14, .28, 139], [.49, .44, .09, .19, 55], [.73, .54, .15, .26, 105], [.40, .78, .15, .19, 44]],
    [[.23, .46, .16, .31, 110], [.43, .37, .09, .19, 42], [.60, .42, .095, .35, 155], [.72, .43, .09, .29, 98], [.44, .78, .16, .19, 42]],
    [[.18, .58, .13, .24, 94], [.36, .32, .10, .27, 83], [.54, .36, .14, .25, 152], [.83, .43, .08, .25, 72], [.69, .72, .16, .15, 62]]
  ];
  const suns = [[414, 110, 62], [230, 109, 69], [157, 102, 55]];
  const {sin, cos, exp, pow, PI} = Math;

  const N = 216;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");

  // Generate the terrain once. Per-frame work only shifts its vertices:
  // foreground, background, sun, and birds have different parallax.
  function terrain(scene, compact) {
    const slices = compact ? 34 : 59;
    const mesh = [];
    for (let j = 0; j <= slices; j++) {
      const v = j / slices;
      const ridge = new Float64Array((N + 1) * 2);
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const a = u + .018 * sin(11*v + 12*u) + .009 * cos(20*v - 27*u);
        const b = v + .03 * sin(u * 16 + v * 4);
        let h = 0;
        for (const [cx, cy, w, d, height] of scenes[scene]) {
          h += height * exp(-pow((a - cx) / w, 2) - pow((b - cy) / d, 2));
        }
        h *= 1 + .072 * sin(37*u + 12*v) + .044 * cos(84*u - 16*v)
          + .019 * sin(171*u + 23*v) + .012 * cos(262*u + 29*v);
        const x = 12 + 553*u + 43*v;
        const y = 193 + 132*v + (12 - 24*u) - h - 18*sin(PI*u) * sin(PI*v);
        ridge[2*i] = x;
        ridge[2*i+1] = y;
      }
      mesh.push(ridge);
    }
    return mesh;
  }

  function paint(view) {
    const {canvas, ctx, mesh, colors, compact, pointer} = view;
    const {paper, ink, sun} = colors;
    const [sx, sy, r] = suns[view.scene];
    const {x, y, strength} = pointer;
    const dx = x * strength, dy = y * strength;
    const px = (1+x) * 310, py = (1+y) * 171;
    ctx.setTransform(canvas.width / 620, 0, 0, canvas.height / 342, 0, 0);
    ctx.clearRect(0, 0, 620, 342);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(sx + 6*dx, sy + 4*dy, r, 0, PI * 2);
    ctx.fill();

    ctx.strokeStyle = ink;
    // A handful of cartographic marks and wisps on the horizon.
    ctx.save();
    ctx.translate(2*dx, 1.5*dy);
    ctx.lineWidth = .7;
    ctx.globalAlpha = .33;
    [[60,145,107],[78,151,147],[389,132,425],[466,146,556],[487,139,521],[61,206,557]].forEach(([x,y,end]) => {
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(end,y); ctx.stroke();
    });
    ctx.restore();
    ctx.save();
    ctx.translate(14*dx, 8*dy - 2*strength);
    ctx.globalAlpha = .85;
    for (const [x, y, w] of [[104,99,10],[141,80,8],[163,92,6]]) {
      ctx.beginPath();
      ctx.moveTo(x - w,y - .34*w);
      ctx.quadraticCurveTo(x - .4*w, y - .36*w, x,y);
      ctx.quadraticCurveTo(x + .32*w,y - .54*w,x + w,y - .60*w);
      ctx.quadraticCurveTo(x + .32*w,y - .22*w,x,y + .21*w);
      ctx.closePath();
      ctx.fillStyle = ink;
      ctx.fill();
    }

    ctx.restore();

    const slices = mesh.length - 1;
    for (let j = 0; j <= slices; j++) {
      const ridge = mesh[j];
      const current = view.buffers[j % 2];
      const previous = view.buffers[1 - j % 2];
      const v = j / slices;
      const shiftX = dx * (3 - 16*v);
      const shiftY = dy * (2 - 10*v);
      const outline = new Path2D();
      for (let i = 0; i < ridge.length; i += 2) {
        const u = ridge[i] + shiftX;
        let height = ridge[i+1] + shiftY;
        // A small crest and trough follow the pointer, fading at the edges.
        if (strength > 0 && Math.abs(u-px) < 195) {
          const a = (u-px) / 74, b = (height-py) / 64;
          height -= strength * 8 * exp(-a*a - b*b) * cos(2.45*a + .75*b);
        }
        current[i] = u;
        current[i+1] = height;
        outline.lineTo(u, height);
      }
      const ground = new Path2D(outline);
      // Only the strip between adjacent contours needs masking, not the
      // entire area below each ridge. A small overlap keeps edges seamless.
      if (j === 0) {
        ground.lineTo(current[2*N],342);
        ground.lineTo(current[0],342);
      } else {
        for (let i = 2*N; i >= 0; i -= 4) {
          ground.lineTo(current[i], Math.max(current[i+1], previous[i+1]) + 10);
        }
      }
      ground.closePath();
      ctx.globalAlpha = 1;
      ctx.fillStyle = paper;
      ctx.fill(ground);

      const depth = .34 + .66 * sin((v + .1) * PI * .84);
      ctx.globalAlpha = depth;
      ctx.lineWidth = (j % 5 ? .84 : 1.17) * (compact ? 1.46 : 1);
      ctx.stroke(outline);
      if (j > 0) {
        ctx.globalAlpha = .54 * depth;
        ctx.lineWidth = compact ? .96 : .63;
        ctx.beginPath();
        for (let i = 0; i < current.length; i += compact ? 16 : 10) {
          if (current[i+1] > previous[i+1]) {
            ctx.moveTo(previous[i], previous[i+1]);
            ctx.lineTo(current[i], current[i+1]);
          }
        }
        ctx.stroke();
      }
    }
    // Break up the hard rectangular edge of the plot.
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-in";
    for (const [x,y] of [[620,0],[0,342]]) {
      const fade = ctx.createLinearGradient(0,0,x,y);
      fade.addColorStop(0,"transparent");
      fade.addColorStop(x ? .13 : .07,"black");
      fade.addColorStop(x ? .87 : .72,"black");
      fade.addColorStop(1,"transparent");
      ctx.fillStyle = fade;
      ctx.fillRect(0,0,620,342);
    }
    ctx.globalCompositeOperation = "source-over";
  }


  let scene = 0;
  let active;

  function mount(canvas) {
    const control = new AbortController();
    const options = {signal: control.signal, passive: true};
    const pointer = {x: 0, y: 0, strength: 0};
    const target = {...pointer};
    const view = {
      canvas, ctx: canvas.getContext("2d", {willReadFrequently: true}), pointer,
      buffers: [new Float64Array(2*N+2), new Float64Array(2*N+2)]
    };
    let frame = 0, last = 0;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      target.strength = pointer.strength = 0;
    }

    function refresh() {
      stop();
      const style = getComputedStyle(canvas);
      const value = name => style.getPropertyValue("--" + name).trim();
      view.colors = {paper: value("paper"), ink: value("ink"), sun: value("sun")};
      const compact = canvas.clientWidth < 480;
      if (compact !== view.compact || scene !== view.scene) {
        view.compact = compact;
        view.scene = scene;
        view.mesh = terrain(scene, compact);
        canvas.width = compact ? 620 : 1240;
        canvas.height = compact ? 342 : 684;
      }
      canvas.setAttribute("aria-label", "线框山景，第 " + (scene+1) + " 幅，共 3 幅");
      paint(view);
    }

    // Time-based easing works on both 60 Hz and high-refresh displays. Once
    // the pointer settles or leaves, snap to the exact target and stop RAF.
    function tick(time) {
      frame = 0;
      if (!canvas.isConnected) return;
      const dt = Math.max(1, time-last);
      last = time;
      const ease = 1 - exp(-dt / (target.strength ? 90 : 126));
      let moving = false;
      for (const key of ["x", "y", "strength"]) {
        const delta = target[key] - pointer[key];
        if (Math.abs(delta) < .0017) pointer[key] = target[key];
        else {
          pointer[key] += delta * ease;
          moving = true;
        }
      }
      paint(view);
      if (moving) frame = requestAnimationFrame(tick);
    }

    function start() {
      if (frame) return;
      last = performance.now() - 12;
      frame = requestAnimationFrame(tick);
    }

    function follow(event) {
      if (motion.matches || event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      const x = (event.clientX - box.left) * 2 / box.width - 1;
      const y = (event.clientY - box.top) * 2 / box.height - 1;
      if (target.strength && target.x === x && target.y === y) return;
      if (!pointer.strength) { pointer.x = x; pointer.y = y; }
      Object.assign(target, {x, y, strength: 1});
      start();
    }
    function leave() {
      if (!target.strength) return;
      target.strength = 0;
      start();
    }
    function reset() {
      if (!frame && !pointer.strength) return;
      stop();
      paint(view);
    }
    canvas.addEventListener("pointerenter", follow, options);
    canvas.addEventListener("pointermove", follow, options);
    canvas.addEventListener("pointerleave", leave, options);
    canvas.addEventListener("pointercancel", leave, options);
    motion.addEventListener("change", reset, options);
    document.addEventListener("visibilitychange", reset, options);
    window.addEventListener("blur", leave, options);
    window.addEventListener("resize", () => {
      if ((canvas.clientWidth < 480) !== view.compact) refresh();
    }, options);
    return {canvas, refresh, dispose() { stop(); control.abort(); }};
  }

  window.drawLandscape = (canvas, next = false) => {
    if (canvas !== active?.canvas) {
      active?.dispose();
      active = canvas ? mount(canvas) : null;
    }
    if (!active) return;
    if (next) scene = (scene + 1) % scenes.length;
    active.refresh();
  };
})();
