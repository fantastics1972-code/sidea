// -------------------------------------------------------------
// MapPilot Landing Page Interactive Logic
// -------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  initDiagnosticTool();
  initSimulator();
  initWaitlistForm();
  initFaqAccordion();
});

/* =============================================================
 * 1. 구글 맵 안전도 자가진단 툴 (Diagnostic Tool)
 * ============================================================= */
function initDiagnosticTool() {
  const diagnosticBox = document.getElementById('diagnostic-box');
  const resultBox = document.getElementById('diagnostic-result');
  const restartBtn = document.getElementById('restart-diag-btn');
  const questions = document.querySelectorAll('.diagnostic-question');
  const fillBar = document.querySelector('.progress-bar .fill');
  const progressText = document.querySelector('.progress-text');
  
  let currentStep = 0;
  let totalScore = 0;
  let selectedReasons = [];

  // 각 버튼 선택 시 이벤트
  questions.forEach((qDiv, stepIndex) => {
    const buttons = qDiv.querySelectorAll('.option-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const score = parseInt(btn.getAttribute('data-score'), 10);
        const reason = btn.getAttribute('data-reason');
        
        totalScore += score;
        selectedReasons.push(reason);
        
        nextStep();
      });
    });
  });

  function nextStep() {
    // 현재 질문 숨기기
    questions[currentStep].classList.add('hidden');
    currentStep++;
    
    if (currentStep < questions.length) {
      // 다음 질문 보이기
      questions[currentStep].classList.remove('hidden');
      
      // 프로그레스 바 업데이트
      const percent = ((currentStep + 1) / questions.length) * 100;
      fillBar.style.width = `${percent}%`;
      progressText.textContent = `${currentStep + 1}단계 / ${questions.length}단계`;
    } else {
      // 결과 화면 연출
      showResult();
    }
  }

  function showResult() {
    diagnosticBox.classList.add('hidden');
    resultBox.classList.remove('hidden');
    
    const riskLevel = document.getElementById('risk-level');
    const scoreNum = document.getElementById('score-num');
    const riskReason = document.getElementById('risk-reason');
    
    scoreNum.textContent = `${totalScore}점`;
    
    // 점수가 높을수록 위험함 (스팸 위험도 가중치 설계)
    // Q1: 자동화(90점), 직접가끔(50점), 방치(10점)
    // Q2: AI자동화(80점), 수동정성(40점), 복붙(30점), 답글무(10점)
    // Q3: 불일치(40점), 모름(60점), 일치(5점)
    // 최대 점수: 90 + 80 + 60 = 230점
    // 최소 점수: 10 + 10 + 5 = 25점
    
    if (totalScore >= 150) {
      riskLevel.textContent = '위험';
      riskLevel.className = 'risk-badge danger';
      riskReason.innerHTML = `<strong>⚠️ 계정 영구 정지 임계점 도달</strong><br>
        AI 자동화 도구 및 매크로 사용 또는 기계적 스팸 의심 요소가 감지되어 구글 스팸 필터 레이더망에 포착되었을 가능성이 큽니다.<br>
        실제로 구글은 유사한 발행 패턴을 지닌 계정들을 불시에 동시 정지(Suspension) 처리하고 있습니다. 지금 즉시 '인간 협업형 가드레일'로 우회 수단을 마련해야 합니다.`;
    } else if (totalScore >= 80) {
      riskLevel.textContent = '주의';
      riskLevel.className = 'risk-badge warning';
      riskReason.innerHTML = `<strong>⚡ 로컬 랭킹 하락 및 노출 정체</strong><br>
        일관적이지 않은 포스팅 주기와 정보 불일치(NAP 미스) 요소로 인해 구글 지도 검색 상위권 노출 경쟁에서 완전히 밀려나고 있습니다.<br>
        완전 자동화는 정지 위험을 키우므로, 안전하게 노출 주기를 잡기 위한 자동 스케줄링 승인 시스템이 권장됩니다.`;
    } else {
      riskLevel.textContent = '안전 지향';
      riskLevel.className = 'risk-badge safe';
      riskReason.innerHTML = `<strong>✔️ 기본 안전 상태이나 관리 한계 도달</strong><br>
        수동 관리를 지향하여 구글 스팸 봇의 위험도는 낮으나, 매주 포스팅을 기획하고 업로드하는 데 사장님의 시간적/정신적 노동력이 심각하게 낭비되고 있습니다.<br>
        MapPilot의 1초 알림톡 검수 기능을 통해 시간 낭비를 99% 아끼면서 노출은 극대화할 수 있습니다.`;
    }
  }

  // 다시 진단하기
  restartBtn.addEventListener('click', () => {
    currentStep = 0;
    totalScore = 0;
    selectedReasons = [];
    
    resultBox.classList.add('hidden');
    diagnosticBox.classList.remove('hidden');
    
    questions.forEach((qDiv, idx) => {
      if (idx === 0) {
        qDiv.classList.remove('hidden');
      } else {
        qDiv.classList.add('hidden');
      }
    });
    
    fillBar.style.width = '33%';
    progressText.textContent = '1단계 / 3단계';
  });
}

/* =============================================================
 * 2. 카카오톡 원클릭 승인 시뮬레이터 (Simulator)
 * ============================================================= */
function initSimulator() {
  const approveBtn = document.getElementById('kakao-approve-btn');
  const userBubble = document.getElementById('user-response-bubble');
  const successBubble = document.getElementById('kakao-success-bubble');
  
  // 구글맵 가상 UI 엘리먼트
  const myShopItem = document.getElementById('my-shop-item');
  const myShopRank = document.getElementById('my-shop-rank');
  const myShopStatus = document.getElementById('my-shop-status');
  
  // 로그 패널
  const logsList = document.getElementById('sim-logs');
  
  let isProcessing = false;

  approveBtn.addEventListener('click', () => {
    if (isProcessing) return;
    isProcessing = true;
    
    // 버튼 비활성화 상태 표현
    approveBtn.disabled = true;
    approveBtn.textContent = '⌛ 발행 진행 중...';
    
    // 로그 추가
    addLog('● 사장님 [1초 승인] 시그널 수신완료 (Human-in-the-loop 검증 성공)', 'log-success');
    
    setTimeout(() => {
      // 사용자 말풍선 노출
      userBubble.classList.remove('hidden');
      
      setTimeout(() => {
        // 성공 카톡 말풍선 노출
        successBubble.classList.remove('hidden');
        approveBtn.textContent = '✓ 승인 완료';
        
        // 로그 추가
        addLog('● 스팸 방지 필터: 페르소나 다변화 프롬프트 난수 매칭 완료', 'log-info');
        addLog('● 스팸 방지 필터: 13분 42초 임의 지연 지연(Randomized Delay) 스케줄링 적용', 'log-info');
        addLog('● 구글 비즈니스 API 커넥터 정상 통신 완료', 'log-info');
        
        setTimeout(() => {
          // 구글맵 랭킹 변경 애니메이션 연출
          addLog('● [성공] 구글 맵 포스팅 정상 게재 및 점수 누적 완료!', 'log-success');
          
          // 가게 순위 변동
          myShopItem.classList.add('success');
          myShopRank.textContent = '2';
          myShopStatus.textContent = '안전 최적화 노출 중';
          myShopStatus.className = 'status-tag safe';
          
          // 순위 정렬 교환 (시뮬레이터 시각화 극대화)
          // 5위였던 가게가 2위로 올라가는 형상 배치
          const parent = myShopItem.parentNode;
          const items = Array.from(parent.children);
          
          // 2위(B 베이커리) 앞에 내 가게를 둔다.
          // index 0: A카페(1위), index 1: 내 가게(2위로 올라감), index 2: B베이커리(3위로 밀려남)
          setTimeout(() => {
            // 기존 랭킹 텍스트 수정
            items[0].querySelector('.rank').textContent = '1';
            myShopItem.querySelector('.rank').textContent = '2';
            items[2].querySelector('.rank').textContent = '3';
            
            parent.insertBefore(myShopItem, items[2]);
            addLog('● [업데이트] "연남동 감성 카페" 로컬 통합 검색 2위 랭크!', 'log-success');
          }, 600);
          
        }, 1000);
        
      }, 1000);
      
    }, 800);
  });
  
  function addLog(text, className) {
    const li = document.createElement('li');
    li.className = className;
    li.textContent = text;
    
    // 서서히 올라가는 로그 창을 위해 스크롤 조절
    logsList.appendChild(li);
    const container = logsList.parentNode;
    container.scrollTop = container.scrollHeight;
  }
}

/* =============================================================
 * 3. 얼리버드 대기자 등록 폼 및 모달 제어 (Waitlist Form)
 * ============================================================= */
function initWaitlistForm() {
  const form = document.getElementById('waitlist-form');
  const modal = document.getElementById('success-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const closeModalSpan = document.querySelector('.close-modal');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // 사장님 입력 값 수집 (콘솔 출력 및 가상 접수)
    const ownerName = document.getElementById('owner-name').value;
    const businessName = document.getElementById('business-name').value;
    const phone = document.getElementById('phone-number').value;
    const bizType = document.getElementById('business-type').value;
    const mapUrl = document.getElementById('google-map-url').value;
    
    console.log('MapPilot 얼리버드 신청 완료:', {
      ownerName,
      businessName,
      phone,
      bizType,
      mapUrl,
      appliedAt: new Date().toISOString()
    });
    
    // 모달 노출
    modal.classList.add('show');
  });

  // 모달 닫기 로직
  const closeModal = () => {
    modal.classList.remove('show');
    form.reset(); // 폼 초기화
  };

  closeModalBtn.addEventListener('click', closeModal);
  closeModalSpan.addEventListener('click', closeModal);
  
  // 모달 외부 클릭 시 닫기
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
}

/* =============================================================
 * 4. FAQ 아코디언 (FAQ Accordion)
 * ============================================================= */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // 이미 열려있는 모든 FAQ 닫기
      faqItems.forEach(innerItem => {
        innerItem.classList.remove('active');
      });
      
      // 현재 누른 것 열기 (기존에 닫혀 있었을 경우)
      if (!isActive) {
        item.classList.add('active');
      }
    });
  });
}
