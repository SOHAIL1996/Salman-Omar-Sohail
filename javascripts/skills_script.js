/* ---------- Skills Data (edit me) ---------- */
const SKILLS = [
    // --- Software ---
    { area: "Software", group: "Systems", title: "Linux Systems", level: 5, tags: ["Ubuntu", "Systemd", "Networking"] },
    { area: "Software", group: "Systems", title: "Edge Computing", level: 5, tags: ["Jetson AGX Thor", "Jetson", "RPi", "Steamdeck"] },
    { area: "Software", group: "Programming", title: "C++", level: 5, tags: ["ROS2", "STL", "CMake"] },
    { area: "Software", group: "Programming", title: "Python", level: 5, tags: ["ROS2", "Flask", "Cython"] },
    { area: "Software", group: "Programming", title: "Bash Scripting", level: 5, tags: ["Automation", "Udev"] },
    { area: "Software", group: "Programming", title: "Rust", level: 2, tags: ["ROS 2 (rclrs)", "Web servers", "robo_webserver_lite"] },
    { area: "Software", group: "Tools", title: "Git/GitHub", level: 5, tags: ["CI/CD", "Actions", "Packages"] },
    { area: "Software", group: "Tools", title: "Docker & Podman", level: 4, tags: ["Containers", "Compose", "Podman"] },
    { area: "Software", group: "Tools", title: "Testing & QA", level: 4, tags: ["pytest", "Property-based testing", "Standards compliance"] },

    { area: "Software", group: "Robotics", title: "ROS 1/2 (All versions)", level: 5, tags: ["Noetic", "Humble", "Jazzy"] },
    { area: "Software", group: "Robotics", title: "Nav2 Navigation", level: 5, tags: ["SLAM", "Localization", "Planning"] },
    { area: "Software", group: "Robotics", title: "MoveIt2", level: 5, tags: ["Motion Planning", "OMPL", "Kinematics"] },
    { area: "Software", group: "Robotics", title: "Gazebo Sim", level: 5, tags: ["Fortress", "Harmonic", "ros2_control"] },
    { area: "Software", group: "Robotics", title: "URDF/XACRO", level: 5, tags: ["Robot Modeling", "TF2"] },
    { area: "Software", group: "Robotics", title: "ros2_control", level: 4, tags: ["Controllers", "Hardware Interface"] },

    { area: "Software", group: "Physical AI", title: "VLA Training & Deployment", level: 4.5, tags: ["XVLA", "Imitation learning", "On-robot inference"] },
    { area: "Software", group: "Physical AI", title: "Teleop Data Collection", level: 5, tags: ["VR teleop (Pico 4 Ultra)", "LeRobot datasets", "Dataset QA"] },
    { area: "Software", group: "Physical AI", title: "Simulation for Learning", level: 4, tags: ["Isaac Sim", "Isaac Lab", "MuJoCo"] },

    { area: "Software", group: "LLMs & Agents", title: "LLM Integration", level: 4, tags: ["LLM task planning", "OpenAI API", "Claude", "Text-to-speech"] },
    { area: "Software", group: "LLMs & Agents", title: "AI Agents & MCP", level: 4, tags: ["Coding agents", "MCP servers", "robo_ai_kanban"] },

    { area: "Software", group: "Sensors", title: "LiDAR Integration", level: 5, tags: ["Livox", "Ouster", "Hesai", "Hokuyo", "Blickfeld"] },
    { area: "Software", group: "Sensors", title: "IMUs", level: 4, tags: ["UM7", "Phidgets", "Lord Microstrain"] },
    { area: "Software", group: "Sensors", title: "Sensor Integration", level: 5, tags: ["LiDAR", "Depth Cameras", "IMU", "GPS", "Routers"] },
    { area: "Software", group: "Sensors", title: "Radar Integration", level: 5, tags: ["Drivers", "Point clouds", "Obstacle detection"] },
    { area: "Software", group: "Sensors", title: "Sonar Integration", level: 5, tags: ["Ultrasonic ranging", "Obstacle detection"] },
    { area: "Software", group: "Sensors", title: "Microphones & Audio", level: 4, tags: ["Mic arrays", "Audio capture", "Speech"] },

    { area: "Software", group: "Protocols", title: "CAN Bus", level: 4, tags: ["SocketCAN", "DBC"] },
    { area: "Software", group: "Protocols", title: "Serial/Modbus", level: 4, tags: ["RS485", "USB"] },

    { area: "Software", group: "Docs", title: "Technical Documentation", level: 5, tags: ["Sphinx", "RST", "Markdown"] },
    { area: "Software", group: "Docs", title: "LaTeX", level: 4, tags: ["Papers", "Manuals"] },

    { area: "Software", group: "Design", title: "Fusion 360", level: 5, tags: ["CAD", "CAM"] },
    { area: "Software", group: "Design", title: "FreeCAD", level: 4, tags: ["CAD", "Part Design", "Assemblies"] },
    { area: "Software", group: "Design", title: "3D Printing", level: 5, tags: ["FDM", "SLA", "Bambu Studio", "PrusaSlicer", "Cura", "Mesh Repair"] },
    { area: "Software", group: "Design", title: "Blender", level: 3, tags: ["Mesh Export", "GLTF"] },

    { area: "Software", group: "AI/ML", title: "Computer Vision", level: 5, tags: ["OpenCV", "YOLO", "Depth"] },
    { area: "Software", group: "AI/ML", title: "Deep Learning", level: 5, tags: ["PyTorch", "TensorFlow"] },
    { area: "Software", group: "AI/ML", title: "Reinforcement Learning", level: 3, tags: ["Isaac Gym", "Locomotion"] },

    { area: "Software", group: "Web", title: "Flask", level: 4, tags: ["REST API", "WebSocket"] },
    { area: "Software", group: "Web", title: "JavaScript/Three.js", level: 4, tags: ["3D Viz", "GLTF"] },
    { area: "Software", group: "Web", title: "HTML/CSS", level: 4, tags: ["Responsive UI"] },

    // --- Hardware ---
    { area: "Hardware", group: "Platforms", title: "Tracked Robots", level: 4, tags: ["Mattro ROVO2", "Mattro ROVO3"] },
    { area: "Hardware", group: "Platforms", title: "Quadrupeds", level: 5, tags: ["Unitree A1", "Unitree A2", "Unitree Go2", "Unitree B1", "Unitree B2", "Unitree B2-W", "Boston Dynamics Spot"] },
    { area: "Hardware", group: "Platforms", title: "Humanoids/Bipeds", level: 4, tags: ["Unitree H1", "Unitree G1", "Unitree G1-D", "Unitree R1", "AgiBot A2", "AgiBot A3 Ultra", "AgiBot X2", "AgiBot G2", "UBTECH Cruzr S2", "LimX P1", "Ascento"] },
    { area: "Hardware", group: "Platforms", title: "Wheeled Robots", level: 5, tags: ["AgileX Hunter", "Segway E1", "Clearpath Husky", "Clearpath Jackal", "Clearpath Ridgeback", "Clearpath Dingo", "Clearpath Boxer", "Clearpath Warthog"] },

    { area: "Hardware", group: "Manipulators", title: "Robot Arms", level: 5, tags: ["Ufactory xARM5/6/7", "Ufactory UF850", "UR5/5e/10e/20", "Kinova Gen3", "Kinova Link 6", "Franka Panda", "AgileX PiPER", "Unitree Z1", "Unitree D1-T", "Robotis OM-X"] },
    { area: "Hardware", group: "Manipulators", title: "Grippers & Dexterous Hands", level: 5, tags: ["Robotiq 2F-85", "Robotiq 2F-140", "Inspire 6-DOF", "SEED", "AgiBot OmniPicker", "Custom"] },

    { area: "Hardware", group: "Sensors", title: "Depth Cameras", level: 5, tags: ["ZEDX", "ZED2", "ZED2i", "RealSense D435/D435i", "RealSense D455", "RealSense D405"] },
    { area: "Hardware", group: "Sensors", title: "RTK-GPS Systems", level: 4, tags: ["Fixposition", "EMLID RS2", "EMLID M2", "Drotek"] },
    { area: "Hardware", group: "Sensors", title: "Radar", level: 5, tags: ["Radar modules", "Mounting", "Wiring"] },
    { area: "Hardware", group: "Sensors", title: "Sonar", level: 5, tags: ["Ultrasonic sensors", "Mounting", "Wiring"] },
    { area: "Hardware", group: "Sensors", title: "Microphones", level: 4, tags: ["Mic arrays", "USB audio"] },

    { area: "Hardware", group: "Integration", title: "Electrical Systems", level: 4, tags: ["Wiring", "Power", "Soldering", "Crimping", "Schematics", "PCB Assembly", "Multimeter Diagnostics"] },

    { area: "Hardware", group: "Manufacturing", title: "3D Printing", level: 5, tags: ["Brackets", "Mounts", "Enclosures", "Sensor Housings", "End-Effectors", "Jigs", "Prototypes"] },
    { area: "Hardware", group: "Manufacturing", title: "Machining", level: 3, tags: ["Lathe", "Drilling", "Milling", "CNC", "Grinding", "Welding", "Sheet Metal"] },
];

/* ---------- Render ---------- */
let grid = null;
let tabs = null;

function dotMeter(level = 0, max = 6) {
    return Array.from({ length: max }, (_, i) =>
        `<span class="dot ${i < level ? 'filled' : ''}" aria-hidden="true"></span>`
    ).join("");
}

function card({ area, group, title, level, tags }) {
    const cls = area.toLowerCase();
    return `
    <article class="skill-card ${cls}" data-area="${area}">
      <div class="skill-head">
        <div class="skill-title">${title}</div>
        <div class="skill-sub">${group}</div>
      </div>
      <div class="skill-meter" role="img" aria-label="${title} proficiency ${level} of 6">
        ${dotMeter(level, 6)}
      </div>
      ${tags?.length ? `<div class="skill-tags">${tags.map(t => `<span class="skill-tag">${t}</span>`).join("")}</div>` : ""}
      <div class="skill-tooltip">${area}</div>
    </article>
  `;
}

function render(filter = "all") {
    // Compact layout (concept 13): one block per group, strongest skills first as chips,
    // the rest behind "+N more". Software groups first, then Hardware.
    const areaOrder = { Software: 0, Hardware: 1 };
    const groupOrder = { Sensors: 0, Platforms: 1, Manufacturing: 2, Integration: 3, Manipulators: 4 };
    const items = SKILLS
        .map((s, i) => ({ ...s, _idx: i }))
        .filter(s => filter === "all" ? true : s.area === filter)
        .sort((a, b) => {
            const ao = (areaOrder[a.area] ?? 99) - (areaOrder[b.area] ?? 99);
            if (ao !== 0) return ao;
            if (a.area === "Hardware") {
                const go = (groupOrder[a.group] ?? 99) - (groupOrder[b.group] ?? 99);
                if (go !== 0) return go;
            }
            return a._idx - b._idx;
        });
    const groups = [];
    items.forEach(s => {
        const key = s.area + "|" + s.group;
        let g = groups.find(x => x.key === key);
        if (!g) { g = { key, area: s.area, group: s.group, items: [] }; groups.push(g); }
        g.items.push(s);
    });
    const SHOW = 2;
    const dotsFor = (lv) => { const full = Math.floor(lv), half = lv - full >= 0.5 ? 1 : 0; return "●".repeat(full) + (half ? "◐" : "") + `<b>${"●".repeat(5 - full - half)}</b>`; };
    const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    grid.classList.add("skills-compact");
    grid.innerHTML = `<p class="sk-legend"><span class="sk-key sk-key-sw">software</span> <span class="sk-key sk-key-hw">hardware</span> · <i class="sk-dots">●●●●●</i> expert · <i class="sk-dots">●●●●<b>●</b></i> advanced · <i class="sk-dots">●●●<b>●●</b></i> proficient · hover a skill for tools</p>` + groups.map(g => {
        const top = [...g.items].sort((a, b) => b.level - a.level || a._idx - b._idx);
        const chips = top.map((s, k) =>
            `<span class="sk-chip${k >= SHOW ? " sk-more" : ""}${s.level >= 5 ? " sk-l5" : ""}" title="${esc(`${s.title} · level ${s.level}/5 · ${s.tags.join(", ")}`)}">${esc(s.title)}<i class="sk-dots" role="img" aria-label="level ${s.level} of 5">${dotsFor(s.level)}</i></span>`
        ).join("");
        const more = top.length > SHOW ? `<button type="button" class="sk-toggle" aria-expanded="false">+${top.length - SHOW} more</button>` : "";
        return `<div class="sk-group" data-area="${g.area}"><h3 class="sk-head"><span>${esc(g.group)}</span><small>${g.area}</small></h3>${chips}${more}</div>`;
    }).join("");
}

/* ---------- SPA-aware init / teardown ---------- */
let _skillsAbort = null;

function initSkills() {
    teardownSkills();
    grid = document.getElementById("skills-grid");
    tabs = document.querySelectorAll(".skills-tab");
    if (!grid) return;

    render();

    _skillsAbort = new AbortController();
    const signal = _skillsAbort.signal;
    tabs.forEach(btn => {
        btn.addEventListener("click", () => {
            tabs.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            render(btn.dataset.filter);
        }, { signal });
    });
    grid.addEventListener("click", (e) => {
        const b = e.target.closest(".sk-toggle");
        if (!b) return;
        const g = b.closest(".sk-group");
        const open = g.classList.toggle("open");
        b.setAttribute("aria-expanded", String(open));
        b.textContent = open ? "show less" : `+${g.querySelectorAll(".sk-more").length} more`;
    }, { signal });
}

function teardownSkills() {
    if (_skillsAbort) { _skillsAbort.abort(); _skillsAbort = null; }
}

if (window.SPA && window.SPA.register) {
    window.SPA.register("index.html", { init: initSkills, teardown: teardownSkills });
}
if (document.getElementById("skills-grid")) initSkills();