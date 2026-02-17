// ดึง Element ทั้งหมด
const slider = document.getElementById('zoomSlider');
const fishImage = document.getElementById('fishImage');
const bloodVideo = document.getElementById('bloodVideo');
const sidebar = document.getElementById('infoSidebar');
const hint = document.getElementById('hint');
const zoomText = document.getElementById('zoomText');
const ambientSound = document.getElementById('ambientSound');
const clickSound = document.getElementById('clickSound');
const successSound = document.getElementById('successSound');
const quizOverlay = document.getElementById('quizOverlay');

// ตัวแปรสำหรับระบบ Quiz
let currentQ = 0;
let score = 0;
let selectedIdx = null;
const quizData = [
    { q: "หลอดเลือดใดไหลเร็วที่สุด?", a: ["Artery", "Vein", "Capillary"], c: 0 },
    { q: "ทิศทางการไหลจากหางกลับหัวคือข้อใด?", a: ["Vein", "Artery", "Capillary"], c: 0 },
    { q: "หลอดเลือดฝอยมีอัตราการไหลเป็นอย่างไร?", a: ["ไหลเร็วมาก", "ไม่ไหลเลย", "ไหลคงที่"], c: 2 },
    { q: "ทำไมถึงนิยมศึกษาที่หางปลา?", a: ["เพราะปลาน่ารัก", "เพราะหางบางและโปร่งแสง", "เพราะหางไม่มีเลือด"], c: 1 }
];

// --- 1. ฟังก์ชันหลักในการซูม ---
slider.addEventListener('input', function() {
    const value = parseInt(this.value);
    
    // คำนวณการซูม (เพิ่มตัวเลขเพื่อให้เห็นผลชัดเจนขึ้น)
    const scaleFactor = 1 + (value / 20); 
    fishImage.style.transform = `scale(${scaleFactor})`;

    // แสดงตัวเลขกำลังขยายบนหน้าจอ
    zoomText.innerText = `🔍 กำลังขยาย: ${scaleFactor.toFixed(1)}x`;

    // จัดการวิดีโอ (เมื่อซูมเกิน 80%)
    if (value >= 80) {
        bloodVideo.style.opacity = "1";
        if (bloodVideo.paused) {
            bloodVideo.play().catch(e => console.log("Video Play Blocked"));
        }
    } else {
        bloodVideo.style.opacity = "0";
        bloodVideo.pause();
    }
});

// --- 2. ฟังก์ชันเปิด/ปิด Sidebar (บล็อกถ้าเปิด Quiz อยู่) ---
const toggleSidebar = () => {
    // ถ้าหน้าต่างแบบทดสอบเปิดอยู่ (คลาส active) จะไม่ให้ทำงาน
    if (quizOverlay.classList.contains('active')) {
        return; 
    }

    const isActive = sidebar.classList.toggle('active');
    hint.style.opacity = isActive ? '0' : '1';
    
    if(clickSound) {
        clickSound.currentTime = 0;
        clickSound.play().catch(e => {});
    }
};

// --- 3. ระบบแบบทดสอบ (Quiz Logic) ---
document.getElementById('startQuizBtn').onclick = () => {
    quizOverlay.classList.add('active');
    // ปิด Sidebar ทันทีถ้าเปิดค้างไว้
    if(sidebar.classList.contains('active')) {
        sidebar.classList.remove('active');
        hint.style.opacity = '1';
    }
    loadQuestion();
};

function loadQuestion() {
    selectedIdx = null;
    document.getElementById('submitBtn').classList.add('hidden');
    const data = quizData[currentQ];
    document.getElementById('questionText').innerText = `คำถามข้อที่ ${currentQ + 1}: ${data.q}`;
    const container = document.getElementById('optionsContainer');
    container.innerHTML = "";

    data.a.forEach((choice, i) => {
        const btn = document.createElement('button');
        btn.innerText = choice;
        btn.className = "option-btn";
        btn.onclick = () => {
            document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedIdx = i;
            document.getElementById('submitBtn').classList.remove('hidden');
        };
        container.appendChild(btn);
    });
}

document.getElementById('submitBtn').onclick = () => {
    if (selectedIdx === quizData[currentQ].c) score++;
    currentQ++;
    if (currentQ < quizData.length) {
        loadQuestion();
    } else {
        showResult();
    }
};

function showResult() {
    document.getElementById('quiz-box').classList.add('hidden');
    const resBox = document.getElementById('resultBox');
    const scoreDisplay = document.getElementById('scoreDisplay');
    resBox.classList.remove('hidden');
    
    scoreDisplay.innerText = `${score}/${quizData.length}`;

    if (score === quizData.length) {
        scoreDisplay.innerText = `${score}/${quizData.length} ยินดีด้วยนะจ๊ะ`;
        document.getElementById('congratsImg').classList.remove('hidden');
        if(successSound) successSound.play().catch(e => {});
    }
}

// --- 4. Event Listeners อื่นๆ ---
window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'e' || e.key === 'ฎ') {
        toggleSidebar();
        if (ambientSound && ambientSound.paused) ambientSound.play().catch(e => {});
    }
});

document.getElementById('viewport').addEventListener('click', () => {
    if (sidebar.classList.contains('active')) toggleSidebar();
    if (ambientSound && ambientSound.paused) ambientSound.play().catch(e => {});
});

document.getElementById('closeQuizBtn').onclick = () => {
    quizOverlay.classList.remove('active');
    // รีเซ็ตค่าใหม่เมื่อกดปิด/ยกเลิก
    currentQ = 0;
    score = 0;
    document.getElementById('quiz-box').classList.remove('hidden');
    document.getElementById('resultBox').classList.add('hidden');
};