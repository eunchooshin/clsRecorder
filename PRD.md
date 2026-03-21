# CLS Voice Recorder - PRD (Product Requirements Document)

**최종 업데이트:** 2026-03-21
**버전:** 1.0 (Version A)
**프로젝트:** CLS 학생 스피킹 과제 녹음기
**배포 URL:** https://cls-recorder.netlify.app
**GitHub:** https://github.com/eunchooshin/clsRecorder

---

## 1. 제품 개요

CLS(Communicative Language School) 학생들이 스피킹 과제를 녹음하고, 자동으로 음성인식(STT) 텍스트와 함께 Google Sheets에 제출할 수 있는 모바일 웹 앱.

### 핵심 가치
- 광고 없는 깔끔한 녹음 환경
- 원클릭 녹음 + 자동 STT + 자동 제출
- PWA 지원으로 앱처럼 설치 가능

---

## 2. 기술 스택

| 구성 요소 | 기술 |
|-----------|------|
| **프론트엔드** | HTML, CSS, Vanilla JS (단일 파일) |
| **서버리스 함수** | Netlify Functions (Node.js 18+) |
| **음성인식 (STT)** | Groq Whisper API (`whisper-large-v3`) |
| **데이터 저장** | Google Sheets (Apps Script) |
| **배포** | Netlify (GitHub 연동 자동 배포) |
| **PWA** | manifest.json + Service Worker 지원 |

---

## 3. 기능 명세

### 3.1 녹음 기능
- 브라우저 마이크 권한 요청 (MediaRecorder API)
- 지원 코덱: `audio/webm;codecs=opus` > `audio/webm` > `audio/ogg` > `audio/mp4`
- 실시간 타이머 표시 (MM:SS)
- 웨이브폼 애니메이션 (녹음 중 시각 피드백)
- 버튼 하나로 시작/정지 토글

### 3.2 음성인식 (STT)
- **엔드포인트:** `/.netlify/functions/transcribe`
- **모델:** `whisper-large-v3` (Groq API)
- **다국어 지원:** 자동 감지 (한국어, 영어, 일본어 등 97개+ 언어)
- **처리 방식:** 녹음 완료 후 백그라운드 비동기 처리
- **응답 형식:** `verbose_json` (언어 감지 정보 포함)

### 3.3 파일 저장 및 공유
- **파일명 형식:** `YYYYMMDD_HHmm_학생이름.mp3`
- **저장:** 기기에 자동 다운로드
- **공유:** Web Share API (모바일 카카오톡, 메시지 등)
- **시트 전송:** Google Sheets에 타임스탬프, 이름, 녹음시간, STT 텍스트 자동 전송

### 3.4 Google Sheets 연동
- **URL:** `config.js`에서 관리
- **전송 데이터:**
  - `timestamp`: 녹음 시작 시각
  - `name`: 학생 이름
  - `duration`: 녹음 길이 (X분 XX초)
  - `sttText`: 음성인식 결과 텍스트

---

## 4. 파일 구조

```
clsRecorder_A/
├── index.html              # 메인 앱 (HTML + CSS + JS 통합)
├── config.js               # Google Sheets URL 설정
├── manifest.json           # PWA 매니페스트
├── netlify.toml            # Netlify 빌드 설정
├── netlify/
│   └── functions/
│       └── transcribe.js   # STT 서버리스 함수
└── images/
    └── icons/              # PWA 아이콘, 파비콘
```

---

## 5. 환경 변수

| 변수명 | 설명 | 설정 위치 |
|--------|------|-----------|
| `GROQ_API_KEY` | Groq Whisper API 인증 키 | Netlify > Site settings > Environment variables |

---

## 6. 배포 구성

### Netlify 설정
- **Site:** cls-recorder.netlify.app
- **GitHub 연동:** `eunchooshin/clsRecorder` (main 브랜치)
- **빌드 명령:** 없음 (정적 파일)
- **Publish directory:** `.`
- **Functions directory:** `netlify/functions`

### 배포 프로세스
1. 코드 수정 후 `git push origin main`
2. Netlify가 자동 감지하여 배포 (또는 `npx netlify deploy --prod --dir=.`)

---

## 7. Version A vs Version B 차이점

| 항목 | Version A | Version B |
|------|-----------|-----------|
| **레이아웃** | 버튼 하단 배치, 미니멀 | 다른 레이아웃 구성 |
| **코드 구조** | 동일 | 동일 |
| **STT 엔진** | whisper-large-v3 | whisper-large-v3 |
| **배포** | cls-recorder.netlify.app | 별도 배포 필요 |

---

## 8. 알려진 제한사항

1. **Groq 무료 플랜 제한:** API 호출 횟수/분 제한 있음
2. **브라우저 호환성:** MediaRecorder API 미지원 브라우저에서는 작동 불가
3. **오프라인:** STT는 인터넷 연결 필요 (녹음 자체는 오프라인 가능)
4. **iOS Safari:** 일부 코덱 제한 있을 수 있음
