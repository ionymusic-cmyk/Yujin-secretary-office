/* 유진 님 전용 비서실 — interactions */
(function () {
  'use strict';

  var KEY_TODO = 'yujin-office.todos.v1';
  var KEY_MEMO = 'yujin-office.memo.v1';

  /* ── 저장소 (사파리 사생활 보호 모드 등에서 실패해도 페이지는 동작) ── */
  var storage = {
    ok: (function () {
      try {
        var t = '__yujin_test__';
        window.localStorage.setItem(t, '1');
        window.localStorage.removeItem(t);
        return true;
      } catch (e) { return false; }
    })(),
    get: function (k, fallback) {
      if (!this.ok) return fallback;
      try {
        var v = window.localStorage.getItem(k);
        return v === null ? fallback : v;
      } catch (e) { return fallback; }
    },
    set: function (k, v) {
      if (!this.ok) return false;
      try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; }
    }
  };

  /* ── 오늘 날짜 / 인사 ── */
  function todayLabel() {
    var d = new Date();
    try {
      return new Intl.DateTimeFormat('ko-KR', {
        year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
      }).format(d);
    } catch (e) {
      return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    }
  }

  function greetingText() {
    var h = new Date().getHours();
    if (h < 5) return '늦은 시간까지 고생 많으세요. 오늘은 푹 쉬어요 🌙';
    if (h < 11) return '좋은 아침이에요, 유진 님 :) 오늘도 차분히 시작해요';
    if (h < 17) return '점심 잘 드셨어요? 오후도 비서실이 챙길게요 ☕️';
    if (h < 21) return '오늘 하루도 수고 많으셨어요, 유진 님 🌷';
    return '저녁 잘 보내고 계세요? 남은 일은 내일 아침에 정리해 드릴게요';
  }

  var pill = document.getElementById('todayPill');
  if (pill) pill.textContent = todayLabel();
  var greet = document.getElementById('greeting');
  if (greet) greet.textContent = greetingText();
  document.title = '유진 님 전용 비서실 · ' + todayLabel();

  /* ── 토스트 ── */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2100);
  }

  /* ── 팀 카드 펼치기 ── */
  var teams = document.querySelectorAll('.team');
  Array.prototype.forEach.call(teams, function (team) {
    var head = team.querySelector('.team__head');
    if (!head) return;
    head.addEventListener('click', function () {
      var open = team.classList.toggle('is-open');
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        // 한 번에 하나만 펼쳐 보기 좋게 (모바일에서 길어지는 것 방지)
        Array.prototype.forEach.call(teams, function (other) {
          if (other !== team && other.classList.contains('is-open')) {
            other.classList.remove('is-open');
            var h = other.querySelector('.team__head');
            if (h) h.setAttribute('aria-expanded', 'false');
          }
        });
      }
    });
  });

  /* ── 할 일 ── */
  var todoForm = document.getElementById('todoForm');
  var todoInput = document.getElementById('todoInput');
  var todoList = document.getElementById('todoList');
  var todoEmpty = document.getElementById('todoEmpty');
  var todoCount = document.getElementById('todoCount');
  var clearDone = document.getElementById('clearDone');
  var todos = [];

  try {
    var raw = storage.get(KEY_TODO, '[]');
    var parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      todos = parsed.filter(function (t) {
        return t && typeof t.text === 'string';
      }).map(function (t) {
        return { id: String(t.id || Date.now() + Math.random()), text: t.text, done: !!t.done };
      });
    }
  } catch (e) { todos = []; }

  function saveTodos() {
    storage.set(KEY_TODO, JSON.stringify(todos));
  }

  function renderTodos() {
    if (!todoList) return;
    todoList.innerHTML = '';
    todos.forEach(function (t) {
      var li = document.createElement('li');
      if (t.done) li.className = 'done';

      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = t.done;
      cb.setAttribute('aria-label', (t.done ? '완료 취소: ' : '완료 표시: ') + t.text);
      cb.addEventListener('change', function () {
        t.done = cb.checked;
        saveTodos();
        renderTodos();
      });

      var span = document.createElement('span');
      span.className = 'todo__text';
      span.textContent = t.text;
      span.addEventListener('click', function () {
        t.done = !t.done;
        saveTodos();
        renderTodos();
      });

      var del = document.createElement('button');
      del.type = 'button';
      del.className = 'todo__del';
      del.textContent = '✕';
      del.setAttribute('aria-label', '삭제: ' + t.text);
      del.addEventListener('click', function () {
        todos = todos.filter(function (x) { return x.id !== t.id; });
        saveTodos();
        renderTodos();
      });

      li.appendChild(cb);
      li.appendChild(span);
      li.appendChild(del);
      todoList.appendChild(li);
    });

    var left = todos.filter(function (t) { return !t.done; }).length;
    if (todoCount) todoCount.textContent = left + '개 남음';
    if (todoEmpty) todoEmpty.hidden = todos.length > 0;
    if (clearDone) clearDone.hidden = !todos.some(function (t) { return t.done; });
  }

  if (todoForm && todoInput) {
    todoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = todoInput.value.replace(/\s+/g, ' ').trim();
      if (!text) { todoInput.focus(); return; }
      todos.push({ id: String(Date.now()) + Math.random().toString(16).slice(2, 6), text: text.slice(0, 80), done: false });
      todoInput.value = '';
      saveTodos();
      renderTodos();
      todoInput.focus();
      if (!storage.ok) toast('이 브라우저에서는 저장이 안 돼요 (사생활 보호 모드)');
    });
  }

  if (clearDone) {
    clearDone.addEventListener('click', function () {
      todos = todos.filter(function (t) { return !t.done; });
      saveTodos();
      renderTodos();
    });
  }
  renderTodos();

  /* ── 메모 ── */
  var memo = document.getElementById('memo');
  var memoSaved = document.getElementById('memoSaved');
  var memoStored = storage.get(KEY_MEMO, '');
  if (memo) memo.value = typeof memoStored === 'string' ? memoStored : '';

  var memoTimer = null;
  function flashSaved(text) {
    if (!memoSaved) return;
    memoSaved.textContent = text;
    memoSaved.classList.add('is-saved');
    setTimeout(function () {
      memoSaved.classList.remove('is-saved');
      memoSaved.textContent = '자동 저장';
    }, 1600);
  }

  if (memo) {
    memo.addEventListener('input', function () {
      clearTimeout(memoTimer);
      memoTimer = setTimeout(function () {
        var ok = storage.set(KEY_MEMO, memo.value);
        flashSaved(ok ? '저장됨 ✓' : '저장 안 됨');
      }, 400);
    });
    // 탭을 닫을 때 마지막 입력도 남기기
    window.addEventListener('pagehide', function () { storage.set(KEY_MEMO, memo.value); });
  }

  /* ── 요청 복사 ── */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }

  var chips = document.querySelectorAll('.chip');
  Array.prototype.forEach.call(chips, function (chip) {
    chip.addEventListener('click', function () {
      var text = chip.getAttribute('data-copy') || chip.textContent;
      copyText(text).then(function () {
        var original = chip.textContent;
        chip.classList.add('copied');
        chip.textContent = '복사됐어요 — 피클에 붙여넣기!';
        setTimeout(function () {
          chip.classList.remove('copied');
          chip.textContent = original;
        }, 1700);
        toast('요청을 복사했어요');
      }).catch(function () {
        toast('복사가 안 됐어요. 길게 눌러 복사해 주세요');
      });
    });
  });
})();
