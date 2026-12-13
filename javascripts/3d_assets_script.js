/*
Software License Agreement (BSD)
@author  Salman Omar Sohail

3D robot showcase on the Profile page: three robots in a column on each side and the
selected one large in the middle (navy stage). Click a side robot to bring it to the
centre; arrows step through all of them. Text never overlays a model: labels sit in
their own rows above/below each viewer. <model-viewer> comes from javascripts/model_scripts.js.
*/
const models = [
    {
        src: "assets/mmp_ridgeback_dualxarm.glb",
        title: "Mobile Manipulation Platform Dual xARM850",
        robot_type: "Omniwheel",
        robot_arm: "Dual Ufactory xARM850",
        Lidar: "Ouster OS1-64 | x2 Hokuyo UST-10LX",
        depth_camera: "x2 Intel Realsense D405 | ZED2i",
        rig: "MBS Rig System x3",
        gripper: "x2 Robotiq 2f-140",
        Software: "ROS2 Humble",
    },
    {
        src: "assets/h1_2.glb",
        title: "Unitree H1-2",
        robot_type: "Bi-Pedal",
        Software: "ROS2 Humble",
        Lidar: "Ouster OS1-64",
        Depth_Camera_i: "Intel Realsense D435i",
        Depth_Camera_ii: "ZED2i",
    },
    {
        src: "assets/mmp_ridgeback_ur5e.glb",
        title: "Mobile Manipulation Platform Ridgeback UR5e",
        robot_type: "Omniwheel",
        robot_arm: "Universal Robots UR5e",
        Lidar: "Ouster OS1-64 | x2 Hokuyo UST-10LX",
        depth_camera: "Intel Realsense D405",
        rig: "MBS Vertical Lift",
        gripper: "Robotiq 2f-140",
        Software: "ROS Noetic | ROS2 Humble",
    },
    {
        src: "assets/mmp_husky.glb",
        title: "Mobile Manipulation Platform Husky",
        robot_type: "Differential Drive",
        sensors: "Hokuyo UST-20LX",
        depth_camera: "Intel Realsense D435i",
    },
    {
        src: "assets/rovo3.glb",
        title: "MBS ROVO3",
        robot_type: "Tracked",
        kit: "Autonomous Mobile Robot Kit",
        Software: "ROS2 Jazzy",
    },
    {
        src: "assets/a300.glb",
        title: "Clearpath Husky A300",
        robot_type: "Differential Drive",
        sensors: "Hokuyo UST-20LX",
    },
    {
        src: "assets/agilex_hunter.glb",
        title: "Agile X Hunter 2.0",
        robot_type: "2WD",
        lidars: "Ouster OS1-64",
        gps: "Drotek GPS",
        depth_camera: "Intel Realsense D435i",
    },
    {
        src: "assets/ascento.glb",
        title: "Ascento Research",
        robot_type: "Bipedal Wheeled",
        sensors: "Livox Mid-360",
        depth_cameras: "ZED2i | Intel Realsense D435i",
        cameras: "4 Surveillance Cameras",
    },
    {
        src: "assets/mbs_rovo2.glb",
        title: "MyBotShop ROVO2",
        robot_type: "Tracked",
        lidars: "Ouster OS1-64",
        gps: "Emlid RS2",
    },
    {
        src: "assets/go2.glb",
        title: "Unitree Go2",
        robot_type: "Quadruped",
        robot_arm: "Open Manipulator - X (Custom)",
        Lidar: "Ouster OS1-64",
        depth_camera: "Intel Realsense D435i",
        thermal_camera: "ZT30",
        Software: "ROS2 Foxy",
    },
    {
        src: "assets/h1.glb",
        title: "Unitree H1",
        robot_type: "Bi-Pedal",
        Software: "ROS2 Foxy",
        Depth_Camera: "Intel Realsense D435i",
        Lidar: "Livox Mid360",
    },
    {
        src: "assets/b2.glb",
        title: "Unitree B2",
        robot_type: "Quadruped",
        Software: "ROS2 Humble",
        Lidar: "Hesai Pandar",
    },
    {
        src: "assets/g1.glb",
        title: "Unitree G1",
        robot_type: "Bi-Pedal",
        Software: "ROS2 Foxy",
        Face_Led: "RGB",
        Lidar: "Livox Mid360",
    },
    {
        src: "assets/agibot_a3_ultra.glb",
        title: "AgiBot A3 Ultra",
        robot_type: "Bi-Pedal",
        degrees_of_freedom: "31 + dexterous hands",
    },
    { src: "assets/inspire_hands.glb", title: "Inspire Hands" },
    { src: "assets/spot.glb", title: "Boston Dynamics Spot" },
    { src: "assets/kuka.glb", title: "Kuka Robotic Arm" },
];

(function () {
    "use strict";
    const SIDE = 3; // robots per side column
    const label = (k) => k.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    const specsOf = (m) => Object.keys(m).filter((k) => k !== "src" && k !== "title").map((k) => [label(k), m[k]]);
    function kindOf(m) {
        const t = (m.title + " " + (m.robot_type || "")).toLowerCase();
        if (/hand/.test(t)) return "Hands";
        if (/arm|kuka/.test(t) && !/platform/.test(t)) return "Arms";
        if (/manipulation/.test(t)) return "Mobile manipulators";
        if (/bi-pedal|g1|h1/.test(t)) return "Humanoids";
        if (/quadruped|spot|go2|b2/.test(t)) return "Quadrupeds";
        if (/ascento/.test(t)) return "Wheel-legged";
        return "Wheeled & tracked";
    }
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;");

    let state = null;

    function init() {
        const root = document.getElementById("robots3d");
        if (!root || state) return;
        const heroMV = root.querySelector(".r3-stage model-viewer");
        const eyebrow = root.querySelector(".r3-eyebrow"), title = root.querySelector(".r3-title"), chips = root.querySelector(".r3-chips");
        const left = root.querySelector(".r3-left"), right = root.querySelector(".r3-right");
        const tile = () => {
            const b = document.createElement("button");
            b.type = "button"; b.className = "r3-tile";
            b.innerHTML = '<small></small><model-viewer autoplay camera-target="auto auto auto" field-of-view="auto" auto-rotate rotation-per-second="18deg" interaction-prompt="none" disable-zoom disable-pan shadow-intensity="1" exposure="1.25" environment-image="neutral" loading="lazy"></model-viewer><span></span>';
            return b;
        };
        // Once a robot has loaded, frame it on its own bounding box so it sits in the middle.
        const frame = (v) => { try { v.updateFraming && v.updateFraming(); v.jumpCameraToGoal && v.jumpCameraToGoal(); } catch (_) {} };
        const onLoad = () => frame(heroMV);
        heroMV.addEventListener("load", onLoad);
        const tilesL = Array.from({ length: SIDE }, tile), tilesR = Array.from({ length: SIDE }, tile);
        tilesL.forEach((t) => left.appendChild(t)); tilesR.forEach((t) => right.appendChild(t));
        let i = 0, timer = 0, hovering = false, onScreen = true;

        function fill(t, k) {
            const m = models[k];
            t.dataset.pick = k;
            t.setAttribute("aria-label", "Show " + m.title);
            t.querySelector("small").textContent = kindOf(m);
            t.querySelector("span").textContent = m.title;
            const v = t.querySelector("model-viewer");
            if (v.getAttribute("src") !== m.src) { v.setAttribute("src", m.src); v.setAttribute("alt", m.title); }
        }
        function show(k) {
            const n = models.length; i = (k + n) % n;
            const m = models[i];
            // Re-centre every robot: drop any orbit/target left over from dragging the previous one.
            heroMV.setAttribute("camera-target", "auto auto auto");
            heroMV.setAttribute("camera-orbit", "auto auto auto");
            heroMV.setAttribute("field-of-view", "auto");
            heroMV.setAttribute("src", m.src); heroMV.setAttribute("alt", m.title);
            eyebrow.textContent = `${kindOf(m)} · ${String(i + 1).padStart(2, "0")} / ${n}`;
            title.textContent = m.title;
            chips.innerHTML = specsOf(m).map(([key, v]) => `<span><b>${esc(key.toUpperCase())}</b> ${esc(v)}</span>`).join('<em aria-hidden="true">│</em>');
            tilesL.forEach((t, j) => fill(t, (i - SIDE + j + n) % n));
            tilesR.forEach((t, j) => fill(t, (i + 1 + j) % n));
            root.querySelector(".r3-head").classList.remove("r3-in"); void root.offsetWidth; root.querySelector(".r3-head").classList.add("r3-in");
            restart();
        }
        function restart() { clearTimeout(timer); timer = setTimeout(() => { if (!hovering && onScreen && !document.hidden) show(i + 1); else restart(); }, 15000); }

        function onClick(e) {
            const t = e.target.closest(".r3-tile"); if (t) return show(+t.dataset.pick);
            if (e.target.closest(".r3-prev")) show(i - 1);
            if (e.target.closest(".r3-next")) show(i + 1);
        }
        function onKey(e) {
            if (e.key === "ArrowLeft") { e.preventDefault(); show(i - 1); }
            if (e.key === "ArrowRight") { e.preventDefault(); show(i + 1); }
        }
        const enter = () => (hovering = true), leave = () => (hovering = false);
        root.addEventListener("click", onClick);
        root.addEventListener("keydown", onKey);
        root.addEventListener("pointerenter", enter);
        root.addEventListener("pointerleave", leave);
        const io = new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; }, { threshold: 0.1 });
        io.observe(root);
        show(0);

        state = {
            dispose() {
                clearTimeout(timer); io.disconnect(); heroMV.removeEventListener("load", onLoad);
                root.removeEventListener("click", onClick); root.removeEventListener("keydown", onKey);
                root.removeEventListener("pointerenter", enter); root.removeEventListener("pointerleave", leave);
                left.innerHTML = ""; right.innerHTML = "";
            },
        };
    }
    function teardown() { if (state) { state.dispose(); state = null; } }

    if (window.SPA && window.SPA.register) window.SPA.register("robots.html", { init, teardown });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else init();
})();
