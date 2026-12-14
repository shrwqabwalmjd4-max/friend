const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');

const introOverlay = document.getElementById('intro-overlay');
const startBtn = document.getElementById('start-btn');
const storyStage = document.getElementById('story-stage');
const photoFrame = document.getElementById('photo-frame');
const centerMessage = document.querySelector('.center-message');
const typedBox = document.getElementById('typed-box');
const forgiveBtn = document.getElementById('forgive-btn');
const finalToast = document.getElementById('final-toast');
const replayBtn = document.getElementById('replay-btn');

const bgAudio = document.getElementById('bg-audio');
const audioToggle = document.getElementById('audio-toggle');

const START_TIME = 7;   // يبدأ من الثانية 7
const END_TIME = 190;   // يقف عند 3 دقائق و10 ثواني

let width, height;
let started = false;
let healed = false;
let isPlaying = false;
let time = 0;

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const particles = Array.from({ length: 42 }, () => ({
  x: Math.random() * window.innerWidth,
  y: Math.random() * window.innerHeight,
  r: Math.random() * 6 + 3,
  vx: (Math.random() - 0.5) * 0.8,
  vy: -Math.random() * 0.7 - 0.2,
  color: ['#6ec1ff', '#6f4e37', '#141414', '#b88b68'][Math.floor(Math.random() * 4)],
  type: Math.random() > 0.5 ? 'circle' : 'note'
}));

function drawScene() {
  ctx.clearRect(0, 0, width, height);
  time += 0.025;

  // اسم AHMED في الخلفية
  ctx.save();
  const fontSize = Math.min(width * 0.2, 210);
  ctx.font = `900 ${fontSize}px "Playfair Display", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = healed ? 'rgba(110, 193, 255, 0.22)' : 'rgba(111, 78, 55, 0.10)';
  ctx.fillText('AHMED', width / 2, height * 0.22 + Math.sin(time) * 6);
  ctx.restore();

  // الموجات الصوتية
  const waveCount = 3;
  const colors = ['#6ec1ff', '#6f4e37', '#141414'];
  for (let w = 0; w < waveCount; w++) {
    ctx.beginPath();
    ctx.lineWidth = w === 0 ? 3 : 1.8;
    ctx.strokeStyle = colors[w];

    for (let x = 0; x <= width; x += 8) {
      const chaos = started ? 0 : Math.sin(x * 0.08 + time * 4) * 18;
      const amp = isPlaying ? (26 - w * 6) : 8;
      const y =
        height * 0.84 +
        Math.sin(x * 0.012 + time * (1.8 + w * 0.4) + w) * amp +
        chaos;

      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // الجزيئات والنوتات
  particles.forEach((p) => {
    p.x += p.vx;
    p.y += p.vy;

    if (p.y < -20) {
      p.y = height + 20;
      p.x = Math.random() * width;
    }
    if (p.x < -20) p.x = width + 20;
    if (p.x > width + 20) p.x = -20;

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = p.color;
    if (p.type === 'circle') {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.font = `${p.r * 3}px sans-serif`;
      ctx.fillText('♪', p.x, p.y);
    }
    ctx.restore();
  });

  requestAnimationFrame(drawScene);
}
drawScene();

function playMusic() {
  try {
    if (bgAudio.currentTime < START_TIME || bgAudio.currentTime >= END_TIME) {
      bgAudio.currentTime = START_TIME;
    }
  } catch (e) {}

  bgAudio.play().then(() => {
    isPlaying = true;
    audioToggle.textContent = '⏸️ إيقاف الأغنية';
  }).catch((err) => {
    console.warn('تعذر تشغيل الصوت:', err);
    audioToggle.textContent = '▶️ اضغط لتشغيل الأغنية';
  });
}

bgAudio.addEventListener('timeupdate', () => {
  if (bgAudio.currentTime >= END_TIME) {
    bgAudio.pause();
    bgAudio.currentTime = START_TIME;
    isPlaying = false;
    audioToggle.textContent = '▶️ إعادة الأغنية';
  }
});

audioToggle.addEventListener('click', () => {
  if (isPlaying) {
    bgAudio.pause();
    isPlaying = false;
    audioToggle.textContent = '▶️ تشغيل الأغنية';
  } else {
    playMusic();
  }
});

const messageLines = [
  'مش بحب الزعل اللي بينا يا <span class="highlight">أحمد</span>، ولا بحب إنك تكون متضايق مني لحظة واحدة 🩵',
  'يمكن ساعات مبعرفش أعبّر صح، أو بتصرف بطريقة تضايقك من غير ما أقصد والله...',
  'بس صدقني إنت <span class="highlight">غالي عندي أوي</span>، وزعلك ده بيفرق معايا أكتر ما تتخيل.',
  'أنا مش عايزة غير إننا نفضل حلوين مع بعض وما نديش فرصة لأي حاجة تبعدنا.',
  '<span class="highlight">حقك عليا يا حبيبي..</span> 🤎🥺',
  '<div class="signature">— حبيبتك سابينا 🩵</div>'
];

let timers = [];

function runTimeline() {
  timers.forEach((t) => clearTimeout(t));
  timers = [];

  typedBox.innerHTML = '';
  forgiveBtn.classList.add('hidden');
  centerMessage.classList.remove('visible');

  // 1. ظهور الصورة في نص الشاشة أول 4 ثواني
  photoFrame.classList.remove('hidden');
  photoFrame.classList.remove('docked-right');
  photoFrame.classList.add('center-pos');

  // 2. بعد 4 ثواني الصورة تروح لليمين وتفضل ثابتة، والكلام يظهر
  const movePhotoTimer = setTimeout(() => {
    photoFrame.classList.remove('center-pos');
    photoFrame.classList.add('docked-right');
    centerMessage.classList.add('visible');

    messageLines.forEach((html, idx) => {
      const lineTimer = setTimeout(() => {
        const p = document.createElement('p');
        p.className = 'line';
        p.innerHTML = html;
        typedBox.appendChild(p);

        if (idx === messageLines.length - 1) {
          const btnTimer = setTimeout(() => {
            forgiveBtn.classList.remove('hidden');
          }, 900);
          timers.push(btnTimer);
        }
      }, idx * 2200);
      timers.push(lineTimer);
    });
  }, 4000);

  timers.push(movePhotoTimer);
}

startBtn.addEventListener('click', () => {
  started = true;
  introOverlay.classList.add('fade-out');
  storyStage.classList.remove('hidden');
  playMusic();
  runTimeline();
});

forgiveBtn.addEventListener('click', () => {
  healed = true;
  finalToast.classList.remove('hidden');
});

replayBtn.addEventListener('click', () => {
  finalToast.classList.add('hidden');
  healed = false;
  runTimeline();
});