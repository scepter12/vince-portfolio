// Selectors
const messages = document.getElementById("messages");
const chatbotToggle = document.getElementById("chatbot-toggle");
const chatbotClose = document.getElementById("chatbot-close");
const chatbotWindow = document.getElementById("chatbot-window");
const menuIcon = document.getElementById("menu-icon");
const navbar = document.querySelector(".navbar");
const navLinks = document.querySelectorAll(".navbar a");
const sections = document.querySelectorAll("section");

// 1. Chatbot Open/Close Toggle
chatbotToggle.addEventListener("click", () => {
    chatbotWindow.classList.toggle("active");
});

chatbotClose.addEventListener("click", () => {
    chatbotWindow.classList.remove("active");
});

// 2. Mobile Responsive Menu
menuIcon.addEventListener("click", () => {
    navbar.classList.toggle("active");
    menuIcon.querySelector("i").classList.toggle("fa-xmark");
});

// Close mobile menu when a link is clicked
navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navbar.classList.remove("active");
        menuIcon.querySelector("i").classList.remove("fa-xmark");
        menuIcon.querySelector("i").classList.add("fa-bars");
    });
});

// 3. Scroll Section Active Navbar Link Highlight
window.addEventListener("scroll", () => {
    let top = window.scrollY;

    sections.forEach(sec => {
        let offset = sec.offsetTop - 150;
        let height = sec.offsetHeight;
        let id = sec.getAttribute("id");

        if (top >= offset && top < offset + height) {
            navLinks.forEach(links => {
                links.classList.remove("active");
            });
            const activeLink = document.querySelector(".navbar a[href*=" + id + "]");
            if (activeLink) {
                activeLink.classList.add("active");
            }
        }
    });
});

// 4. Rotating Typewriter Effect
const words = ["BS Metallurgical Engineer", "Virtual Assistant", "Researcher", "Academic Tutor"];
let wordIdx = 0;
let charIdx = 0;
let isDeleting = false;
const typingTextElement = document.querySelector(".typing-text");

function typeEffect() {
    const currentWord = words[wordIdx];
    
    if (isDeleting) {
        typingTextElement.textContent = currentWord.substring(0, charIdx - 1);
        charIdx--;
    } else {
        typingTextElement.textContent = currentWord.substring(0, charIdx + 1);
        charIdx++;
    }

    let typeSpeed = isDeleting ? 40 : 80;

    if (!isDeleting && charIdx === currentWord.length) {
        typeSpeed = 2000; // Pause at full word
        isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        typeSpeed = 500; // Pause before typing next word
    }

    setTimeout(typeEffect, typeSpeed);
}

// Start Typewriter
if (typingTextElement) {
    typeEffect();
}

// 5. Chatbot Core Logic (Flask Fetch Integration)
function addMessage(text, cls) {
    const div = document.createElement("div");
    div.className = "message " + cls;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

async function loadHistory() {
    try {
        const response = await fetch("/history");
        const data = await response.json();
        messages.innerHTML = "";
        
        // Welcome message if history is empty
        if (!data.history || data.history.length === 0) {
            addMessage("Hi, I am Scepter, Vince's virtual assistant. Ask me anything about Vince's skills, education, or work experiences!", "bot");
            return;
        }
        
        data.history.forEach(msg => {
            const cls = msg.role === "user" ? "user" : "bot";
            addMessage(msg.content, cls);
        });
    } catch (e) {
        console.error("Failed to load history:", e);
    }
}

async function sendMessage() {
    const input = document.getElementById("message");
    const message = input.value.trim();
    if (message === "") return;

    addMessage(message, "user");
    input.value = "";

    // Show bouncing dot indicator
    const thinkingNode = addThinkingIndicator();

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();
        
        // Remove typing indicator and add response
        thinkingNode.innerHTML = "";
        thinkingNode.classList.remove("thinking-indicator");
        thinkingNode.textContent = data.response;
    } catch (e) {
        thinkingNode.innerHTML = "";
        thinkingNode.classList.remove("thinking-indicator");
        thinkingNode.textContent = "Server Not Available.";
    }

    messages.scrollTop = messages.scrollHeight;
}

function addThinkingIndicator() {
    const div = document.createElement("div");
    div.className = "message bot thinking-indicator";

    const container = document.createElement("div");
    container.className = "thinking-container";

    for (let i = 0; i < 3; i++) {
        const dot = document.createElement("div");
        dot.className = "dot";
        container.appendChild(dot);
    }

    div.appendChild(container);
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
}

async function resetChat() {
    try {
        await fetch("/reset", {
            method: "POST"
        });
        messages.innerHTML = "";
        addMessage("Nareset na ang chat history. Magtanong muli tungkol kay Vince!", "bot");
    } catch (e) {
        console.error("Failed to reset chat:", e);
    }
}

// Automatically load history on page load
window.addEventListener("DOMContentLoaded", loadHistory);

// Contact Form -> n8n Webhook
const contactForm = document.querySelector(".contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const submitBtn = contactForm.querySelector('input[type="submit"]');
        const originalText = submitBtn.value;

        submitBtn.value = "Sending...";
        submitBtn.disabled = true;

        const formData = new FormData(contactForm);

        const data = {
            name: formData.get("name"),
            email: formData.get("email"),
            phone: formData.get("phone"),
            subject: formData.get("subject"),
            message: formData.get("message")
        };

        try {

            const response = await fetch(
                "/contact",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                }
            );

            if (response.ok) {
                alert("Thank you! Your message has been sent.");
                contactForm.reset();
            } else {
                alert("Unable to submit your message.");
            }

        } catch (err) {

            console.error(err);

            alert("Server unavailable.");

        }

        submitBtn.value = originalText;
        submitBtn.disabled = false;

    });
}

// =========================================================
// 6. UI MODE SWITCHER (Normal Mode vs Simple Mode)
// =========================================================
const btnNormalMode = document.getElementById("btn-normal-mode");
const btnSimpleMode = document.getElementById("btn-simple-mode");
const scrollProgress = document.getElementById("scroll-progress");
const webglCanvas = document.getElementById("webgl-bg");

let currentMode = localStorage.getItem("portfolio_mode") || "normal";
let bgAnimationId = null;
let bgResizeHandler = null;

function setMode(mode) {
    currentMode = mode === "simple" ? "simple" : "normal";
    localStorage.setItem("portfolio_mode", currentMode);

    if (currentMode === "simple") {
        document.body.classList.remove("normal-mode", "cursor-hover");
        document.body.classList.add("simple-mode");
        btnSimpleMode?.classList.add("active");
        btnNormalMode?.classList.remove("active");
        stopWebGLBackground();
        resetCardTransforms();
    } else {
        document.body.classList.remove("simple-mode");
        document.body.classList.add("normal-mode");
        btnNormalMode?.classList.add("active");
        btnSimpleMode?.classList.remove("active");
        startWebGLBackground();
    }
}

btnNormalMode?.addEventListener("click", () => setMode("normal"));
btnSimpleMode?.addEventListener("click", () => setMode("simple"));

// =========================================================
// 7. SCROLL PROGRESS & STAGGERED REVEAL ANIMATIONS
// =========================================================
window.addEventListener("scroll", () => {
    if (currentMode !== "normal" || !scrollProgress) return;
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;
});

const revealTargets = document.querySelectorAll(
    ".heading, .services-box, .skill-card, .timeline-item, .experience-box, .portfolio-box, .contact-item, .contact-form"
);

revealTargets.forEach((el, idx) => {
    el.classList.add("reveal-item");
    el.style.transitionDelay = `${(idx % 4) * 70}ms`;
});

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
            }
        });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

revealTargets.forEach((el) => revealObserver.observe(el));

// =========================================================
// 8. PRECISION CUSTOM CURSOR & MAGNETIC HOVER (Normal Mode)
// =========================================================
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let ringX = mouseX;
let ringY = mouseY;

const isFinePointer = window.matchMedia("(pointer: fine)").matches;

if (isFinePointer && cursorDot && cursorRing) {
    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (currentMode === "normal") {
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        }
    });

    function animateCursor() {
        if (currentMode === "normal") {
            ringX += (mouseX - ringX) * 0.16;
            ringY += (mouseY - ringY) * 0.16;
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
        }
        requestAnimationFrame(animateCursor);
    }
    animateCursor();

    const interactiveEls = document.querySelectorAll(
        "a, button, input[type='submit'], .portfolio-box, .services-box, .skill-card, .experience-box"
    );
    interactiveEls.forEach((el) => {
        el.addEventListener("mouseenter", () => {
            if (currentMode === "normal") document.body.classList.add("cursor-hover");
        });
        el.addEventListener("mouseleave", () => {
            document.body.classList.remove("cursor-hover");
        });
    });

    // Subtle Magnetic Effect on Buttons & Social Icons
    const magneticEls = document.querySelectorAll(".btn, .social-media a");
    magneticEls.forEach((el) => {
        el.addEventListener("mousemove", (e) => {
            if (currentMode !== "normal") return;
            const rect = el.getBoundingClientRect();
            const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
            const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
            el.style.transform = `translate(${dx}px, ${dy}px)`;
        });
        el.addEventListener("mouseleave", () => {
            el.style.transform = "";
        });
    });
}

// =========================================================
// 9. 3D CARD TILT & CORAL SPOTLIGHT GLOW (Normal Mode)
// =========================================================
const tiltCards = document.querySelectorAll(
    ".services-box, .skill-card, .experience-box, .portfolio-box, .timeline-content"
);

function resetCardTransforms() {
    tiltCards.forEach((card) => {
        card.style.transform = "";
    });
}

tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
        if (currentMode !== "normal") return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);

        const rotateY = ((x / rect.width) - 0.5) * 7;
        const rotateX = ((y / rect.height) - 0.5) * -7;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener("mouseleave", () => {
        card.style.transform = "";
    });
});

// =========================================================
// 10. WEBGL2 FLUID SHADER BACKGROUND (Keep Site Color Palette)
// =========================================================
function stopWebGLBackground() {
    if (bgAnimationId !== null) {
        cancelAnimationFrame(bgAnimationId);
        bgAnimationId = null;
    }
    if (bgResizeHandler) {
        window.removeEventListener("resize", bgResizeHandler);
        bgResizeHandler = null;
    }
}

function startWebGLBackground() {
    if (!webglCanvas || bgAnimationId !== null) return;

    const gl = webglCanvas.getContext("webgl2");
    if (!gl) {
        startFallbackCanvasBackground();
        return;
    }

    const vsSource = `#version 300 es
        in vec2 a_position;
        void main() {
            gl_Position = vec4(a_position, 0.0, 1.0);
        }
    `;

    const fsSource = `#version 300 es
        precision highp float;
        uniform vec2 u_resolution;
        uniform float u_time;
        uniform vec2 u_mouse;
        out vec4 outColor;

        void main() {
            vec2 uv = gl_FragCoord.xy / u_resolution.xy;
            vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);
            vec2 m = (u_mouse - 0.5 * u_resolution.xy) / min(u_resolution.x, u_resolution.y);

            float t = u_time * 0.25;
            float distToMouse = length(p - m);
            float ripple = exp(-distToMouse * 3.2) * 0.35;

            float wave1 = sin(p.x * 3.0 + t + cos(p.y * 2.5 - t * 0.8));
            float wave2 = cos(p.y * 3.2 - t * 1.1 + sin(p.x * 2.2 + t));
            float field = (wave1 + wave2) * 0.5 + ripple;

            // Keep exact site colors: #070708 dark base + #ff5e43 / #e03e22 coral ember glow
            vec3 bgDark = vec3(0.027, 0.027, 0.031);
            vec3 coralGlow = vec3(1.0, 0.369, 0.263);
            vec3 emberDeep = vec3(0.878, 0.243, 0.133);

            float intensity = smoothstep(0.15, 1.15, field) * 0.16;
            float mouseAura = exp(-distToMouse * 2.4) * 0.14;

            vec3 color = bgDark;
            color = mix(color, emberDeep, intensity);
            color += coralGlow * mouseAura;

            // Subtle film grain / vignette
            float vignette = 1.0 - smoothstep(0.4, 1.35, length(p));
            color *= (0.75 + 0.25 * vignette);

            outColor = vec4(color, 1.0);
        }
    `;

    function compileShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        return shader;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");

    let smoothMouseX = window.innerWidth * 0.5;
    let smoothMouseY = window.innerHeight * 0.5;

    bgResizeHandler = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        webglCanvas.width = window.innerWidth * dpr;
        webglCanvas.height = window.innerHeight * dpr;
        gl.viewport(0, 0, webglCanvas.width, webglCanvas.height);
    };
    bgResizeHandler();
    window.addEventListener("resize", bgResizeHandler);

    const startTime = performance.now();
    function render(now) {
        if (currentMode !== "normal") return;
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        smoothMouseX += (mouseX - smoothMouseX) * 0.06;
        smoothMouseY += ((window.innerHeight - mouseY) - smoothMouseY) * 0.06;

        gl.uniform2f(resLoc, webglCanvas.width, webglCanvas.height);
        gl.uniform1f(timeLoc, (now - startTime) * 0.001);
        gl.uniform2f(mouseLoc, smoothMouseX * dpr, smoothMouseY * dpr);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
        bgAnimationId = requestAnimationFrame(render);
    }
    bgAnimationId = requestAnimationFrame(render);
}

function startFallbackCanvasBackground() {
    if (!webglCanvas) return;
    const ctx = webglCanvas.getContext("2d");
    if (!ctx) return;

    bgResizeHandler = () => {
        webglCanvas.width = window.innerWidth;
        webglCanvas.height = window.innerHeight;
    };
    bgResizeHandler();
    window.addEventListener("resize", bgResizeHandler);

    function drawFallback() {
        if (currentMode !== "normal") return;
        ctx.fillStyle = "#070708";
        ctx.fillRect(0, 0, webglCanvas.width, webglCanvas.height);
        const grad = ctx.createRadialGradient(mouseX, mouseY, 10, mouseX, mouseY, 320);
        grad.addColorStop(0, "rgba(255, 94, 67, 0.14)");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, webglCanvas.width, webglCanvas.height);
        bgAnimationId = requestAnimationFrame(drawFallback);
    }
    bgAnimationId = requestAnimationFrame(drawFallback);
}

// Initialize saved mode on load
setMode(currentMode);