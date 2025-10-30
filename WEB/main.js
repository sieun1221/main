const items = document.querySelectorAll('.item');
const info = document.querySelector('.card-info');
const countryName = document.querySelector('.country-name');

const countryList = ['Japan', 'Ireland', 'Türkiye', 'Switzerland'];
let current = 0;

// 각 나라별 연결 페이지
const countryLinks = [
  'files/japan.html',
  'files/ireland.html',
  'files/turkiye.html',
  'files/switzerland.html'
];

// 드래그/클릭 판정용
let isDragging = false;
let dragEnabled = true;
let startX = 0;
let endX = 0;
let pressedIndex = -1; // mousedown 시 눌린 카드 인덱스 기억

function updateOrbit() {
  const total = items.length;
  const radiusX = window.innerHeight * 1.08;
  const radiusY = window.innerHeight * 0.82;
  const centerX = window.innerWidth / 2;
  const centerY = -660;
  const baseAngleStep = (20 * Math.PI) / 180;

  for (let i = 0; i < total; i++) {
    const offset = i - current;
    const baseAngle = Math.PI / 2;
    const stretchFactor = 1 + Math.pow(Math.abs(offset) / (total - 1), 2) * 0.15;
    const angle = baseAngle - offset * baseAngleStep * stretchFactor;

    const x = radiusX * Math.cos(angle);
    const y = radiusY * Math.sin(angle);
    const bottom = y + centerY + 100;

    items[i].style.left = `${centerX + x - 139}px`;
    items[i].style.bottom = `${bottom}px`;

    const distance = Math.abs(offset);
    const scale = distance === 0 ? 1.3 : distance === 1 ? 0.9 : 0.8;
    items[i].style.transform = `scale(${scale})`;
    items[i].classList.toggle('active', i === current);

    // 커서 힌트: 중앙은 클릭, 나머지는 드래그
    items[i].style.cursor = i === current ? 'pointer' : 'grab';
  }

  // 중앙 카드 라벨 갱신
  countryName.textContent = countryList[current];
  info.classList.add('active');
}

updateOrbit();
window.addEventListener('resize', updateOrbit);

// 휠 이동
window.addEventListener('wheel', (e) => {
  if (e.deltaY > 0 && current < items.length - 1) current++;
  else if (e.deltaY < 0 && current > 0) current--;
  updateOrbit();
});

// 방향키 이동
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' && current < items.length - 1) current++;
  else if (e.key === 'ArrowLeft' && current > 0) current--;
  updateOrbit();
});

// 좌우 버튼
document.querySelector('.arrow.left').addEventListener('click', () => {
  if (current > 0) { current--; updateOrbit(); }
});
document.querySelector('.arrow.right').addEventListener('click', () => {
  if (current < items.length - 1) { current++; updateOrbit(); }
});

// 유틸: 타깃이 몇 번째 카드인지 찾기
function indexFromEventTarget(target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i].contains(target)) return i;
  }
  return -1;
}

// 드래그/클릭 통합 제어
document.addEventListener('mousedown', (e) => {
  pressedIndex = indexFromEventTarget(e.target);

  // 중앙 카드 누르면: 드래그 비활성화(클릭 우선)
  if (pressedIndex === current && pressedIndex !== -1) {
    dragEnabled = false;
    isDragging = false;
    startX = e.clientX; // 기록만
    return;
  }

  // 나머지 카드: 드래그 전용
  dragEnabled = true;
  isDragging = true;
  startX = e.clientX;
  endX = startX;
  document.body.style.cursor = 'grabbing';
});

document.addEventListener('mousemove', (e) => {
  if (isDragging && dragEnabled) {
    endX = e.clientX;
  }
});

document.addEventListener('mouseup', (e) => {
  // 중앙 카드 클릭 처리
  if (!dragEnabled && pressedIndex === current && pressedIndex !== -1) {
    // 클릭 판단: 이동 거의 없었을 때만
    const diff = Math.abs(e.clientX - startX);
    if (diff < 10) {
      window.location.href = countryLinks[current]; // 같은 창 이동
    }
    // 상태 초기화
    dragEnabled = true;
    pressedIndex = -1;
    return;
  }

  // 드래그 처리 (중앙 제외 카드만)
  if (isDragging && dragEnabled) {
    const diff = endX - startX;
    if (Math.abs(diff) > 60) {
      if (diff > 0 && current > 0) current--;
      else if (diff < 0 && current < items.length - 1) current++;
      updateOrbit();
    }
  }

  // 상태 초기화
  isDragging = false;
  dragEnabled = true;
  pressedIndex = -1;
  document.body.style.cursor = 'default';
});

document.addEventListener('mouseleave', () => {
  isDragging = false;
  dragEnabled = true;
  pressedIndex = -1;
  document.body.style.cursor = 'default';
});
