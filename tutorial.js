/* =========================================================
   생각 기록 타이머 - tutorial.js  (처음 쓰는 사람을 위한 사용법 안내)

   [어떻게 동작하나]
   - 처음 열면 자동으로 시작 (한 번 끝내거나 건너뛰면 다시 안 뜸)
   - 사이드바 오른쪽 위 '?'를 누르면 언제든 다시 볼 수 있음
   - 화면을 어둡게 하고, 설명할 버튼만 밝게 비춘 뒤(스포트라이트) 옆에 말풍선을 띄움
   - 다음 / 이전 버튼, 키보드 → ← 로 넘기고, Esc나 '건너뛰기'로 끝냄
   - 안내할 버튼이 화면에 없으면(예: 로그인 설정 전) 그 단계는 건너뜀

   ※ 안내 문장을 고치거나 단계를 추가하려면 아래 TUTORIAL_STEPS만 바꾸면 됨
   ========================================================= */

(function () {
  const DONE_KEY = 'ttt.tutorialDone';   // 한 번 본 적 있으면 '1'

  // 안내 단계: target = 비출 버튼(없으면 화면 가운데 말풍선), when = 이 단계를 보여 줄 조건
  const TUTORIAL_STEPS = [
    {
      title: '생각 기록 타이머',
      text: '공부하다 떠오른 잡생각은 적어 두고, 공부는 계속하는 타이머예요. 1분이면 다 알 수 있어요!',
      char: true,
    },
    {
      target: '#pomoSettings',
      title: '집중 시간 정하기',
      text: "'제한 없음'은 계속 흐르는 타이머예요. 시간을 정하면 집중과 휴식을 번갈아 해요.",
    },
    {
      target: '#goalInput',
      title: '무엇을 할지 적기',
      text: '비워 두면 1, 2처럼 번호가 붙어요.',
    },
    {
      target: '.timer-controls',
      title: '시작!',
      text: '공부 중에 잡생각이 떠오르면 옆 칸에 적어 두세요. 보관함에 넣어 두었다가, 끝나면 한꺼번에 보여 드려요.',
    },
    {
      target: '#openNote',
      title: '메모장 · 할 일',
      text: '📝는 자유롭게 적는 메모장, ✅는 체크하며 지우는 할 일 목록이에요. 공부 중에도 계속 보여요.',
    },
    {
      target: '#openVault',
      title: '생각 보관함',
      text: '적어 둔 생각이 할 일 · 아이디어 · 궁금한 것으로 알아서 나뉘어 모여 있어요.',
    },
    {
      target: '#openHistory',
      title: '기록함',
      text: '주간 · 월간 공부 시간을 보고, 오늘 기록으로 SNS용 이미지도 만들 수 있어요.',
    },
    {
      target: '.side-colors',
      title: '화면 색상',
      text: '마음에 드는 색을 골라 보세요. 무지개는 직접 고르기예요.',
    },
    {
      target: '#account',
      title: '로그인',
      text: '구글로 로그인하면 다른 기기에서도 기록이 이어져요.',
    },
    {
      target: '#sideToggle',
      title: '사이드바 접기',
      text: '로고를 누르면 사이드바를 숨기거나 다시 펼 수 있어요.',
    },
    {
      target: '#openTutorial',
      title: '사용법 다시 보기',
      text: "이 안내는 '?'를 누르면 언제든 다시 볼 수 있어요.",
    },
  ];

  const $ = (id) => document.getElementById(id);
  let steps = [];        // 이번에 보여 줄 단계들 (화면에 없는 버튼은 뺌)
  let index = 0;         // 지금 몇 번째 단계인지
  let root = null;       // 안내 화면 전체 (어두운 배경 + 스포트라이트 + 말풍선)
  let sideWasHidden = false;   // 안내 전에 사이드바를 숨겨 두었는지 (끝나면 되돌림)


  /* ---------- 1. 안내 화면 만들기 ---------- */

  function build() {
    root = document.createElement('div');
    root.className = 'tour';
    root.innerHTML = `
      <div class="tour-block"></div>
      <div class="tour-spot"></div>
      <div class="tour-bubble" role="dialog" aria-modal="true" aria-labelledby="tourTitle" aria-describedby="tourText">
        <div class="review-char tour-char" aria-hidden="true"></div>
        <div class="tour-head">
          <strong id="tourTitle" class="tour-title"></strong>
          <span class="tour-count"></span>
        </div>
        <p id="tourText" class="tour-text"></p>
        <div class="tour-dots" aria-hidden="true"></div>
        <div class="tour-buttons">
          <button class="tour-skip" type="button">건너뛰기</button>
          <span class="tour-gap"></span>
          <button class="btn tour-prev" type="button">이전</button>
          <button class="btn primary tour-next" type="button">다음</button>
        </div>
        <span class="tour-arrow" aria-hidden="true"></span>
      </div>`;
    document.body.append(root);
    root.querySelector('.tour-skip').addEventListener('click', () => end());
    root.querySelector('.tour-prev').addEventListener('click', () => go(index - 1));
    root.querySelector('.tour-next').addEventListener('click', () => go(index + 1));
  }

  // 안내할 버튼이 지금 화면에 보이는지 (숨겨져 있으면 그 단계는 건너뜀)
  function visible(selector) {
    const node = document.querySelector(selector);
    if (!node || node.closest('[hidden]')) return false;
    const r = node.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }


  /* ---------- 2. 시작 / 넘기기 / 끝내기 ---------- */

  function start() {
    if (root) return;
    if (typeof timer !== 'undefined' && timer.active) return;   // 공부 중에는 안 함
    if (typeof closeDrawer === 'function') closeDrawer(false);  // 열려 있던 옆 창 닫기

    // 사이드바를 숨겨 두었으면 안내하는 동안만 잠깐 보이게
    sideWasHidden = document.body.classList.contains('side-hidden');
    document.body.classList.remove('side-hidden');

    steps = TUTORIAL_STEPS.filter((s) => !s.target || visible(s.target));
    build();
    document.body.classList.add('touring');
    go(0);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    document.addEventListener('keydown', onKey, true);
  }

  function go(i) {
    if (i < 0) return;
    if (i >= steps.length) { end(); return; }
    index = i;
    const step = steps[i];
    const bubble = root.querySelector('.tour-bubble');

    root.querySelector('.tour-title').textContent = step.title;
    root.querySelector('.tour-text').textContent = step.text;
    root.querySelector('.tour-count').textContent = `${i + 1} / ${steps.length}`;
    root.querySelector('.tour-char').hidden = !step.char;
    root.querySelector('.tour-prev').hidden = i === 0;
    root.querySelector('.tour-next').textContent =
      i === 0 ? '알려 주세요' : i === steps.length - 1 ? '시작하기' : '다음';
    root.querySelector('.tour-dots').replaceChildren(...steps.map((_, k) => {
      const dot = document.createElement('span');
      if (k === i) dot.className = 'on';
      return dot;
    }));

    // 비출 버튼이 화면 밖이면 보이는 곳까지 스크롤 (주로 휴대폰)
    const node = step.target && document.querySelector(step.target);
    if (node) node.scrollIntoView({ block: 'center', inline: 'nearest' });
    place();
    root.querySelector('.tour-next').focus();
    bubble.classList.remove('pop');
    void bubble.offsetWidth;          // 애니메이션을 처음부터 다시
    bubble.classList.add('pop');
  }

  // 끝내기: 다시 안 뜨게 저장하고, 사이드바 상태를 되돌림
  function end() {
    if (!root) return;
    localStorage.setItem(DONE_KEY, '1');
    window.removeEventListener('resize', place);
    window.removeEventListener('scroll', place, true);
    document.removeEventListener('keydown', onKey, true);
    root.remove();
    root = null;
    document.body.classList.remove('touring');
    if (sideWasHidden) document.body.classList.add('side-hidden');
    $('openTutorial').focus();
  }

  // 키보드: → / Enter 다음, ← 이전, Esc 끝 (뒤쪽 화면의 Esc 동작은 막음)
  function onKey(e) {
    if (!root) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    else if (e.key === 'Tab') {       // 말풍선 밖으로 포커스가 나가지 않게
      const buttons = [...root.querySelectorAll('button:not([hidden])')];
      const k = buttons.indexOf(document.activeElement);
      e.preventDefault();
      buttons[(k + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
  }


  /* ---------- 3. 스포트라이트 · 말풍선 위치 정하기 ---------- */

  function place() {
    if (!root) return;
    const step = steps[index];
    const spot = root.querySelector('.tour-spot');
    const bubble = root.querySelector('.tour-bubble');
    const arrow = root.querySelector('.tour-arrow');
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const node = step.target && document.querySelector(step.target);

    // 첫 단계처럼 비출 버튼이 없으면 → 화면 가운데
    if (!node) {
      spot.classList.add('none');
      arrow.hidden = true;
      bubble.style.left = `${Math.max(12, (vw - bubble.offsetWidth) / 2)}px`;
      bubble.style.top = `${Math.max(12, (vh - bubble.offsetHeight) / 2)}px`;
      return;
    }

    // 스포트라이트: 버튼보다 조금 크게 (주변은 큰 그림자로 어둡게)
    const r = node.getBoundingClientRect();
    const pad = 6;
    spot.classList.remove('none');
    Object.assign(spot.style, {
      left: `${r.left - pad}px`,
      top: `${r.top - pad}px`,
      width: `${r.width + pad * 2}px`,
      height: `${r.height + pad * 2}px`,
    });

    // 말풍선: 아래 → 위 → 오른쪽 → 왼쪽 중 자리가 있는 곳에
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const gap = 16;
    let side;
    if (vh - r.bottom >= bh + gap + 12) side = 'bottom';
    else if (r.top >= bh + gap + 12) side = 'top';
    else if (vw - r.right >= bw + gap + 12) side = 'right';
    else side = 'left';

    let left;
    let top;
    if (side === 'bottom' || side === 'top') {
      left = r.left + r.width / 2 - bw / 2;
      top = side === 'bottom' ? r.bottom + pad + gap : r.top - pad - gap - bh;
    } else {
      left = side === 'right' ? r.right + pad + gap : r.left - pad - gap - bw;
      top = r.top + r.height / 2 - bh / 2;
    }
    left = Math.min(Math.max(12, left), vw - bw - 12);   // 화면 밖으로 안 나가게
    top = Math.min(Math.max(12, top), vh - bh - 12);
    bubble.style.left = `${left}px`;
    bubble.style.top = `${top}px`;

    // 꼬리(화살표): 버튼 가운데를 가리키게
    arrow.hidden = false;
    arrow.dataset.side = side;
    if (side === 'bottom' || side === 'top') {
      arrow.style.left = `${Math.min(Math.max(18, r.left + r.width / 2 - left), bw - 18)}px`;
      arrow.style.top = '';
    } else {
      arrow.style.top = `${Math.min(Math.max(18, r.top + r.height / 2 - top), bh - 18)}px`;
      arrow.style.left = '';
    }
  }


  /* ---------- 4. 연결 ---------- */

  $('openTutorial').addEventListener('click', start);

  // 처음 열었을 때 자동으로 (화면이 다 그려진 뒤에)
  if (!localStorage.getItem(DONE_KEY)) {
    window.addEventListener('load', () => setTimeout(start, 400));
  }
})();
