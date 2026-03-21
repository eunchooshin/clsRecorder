# CLS 녹음기 - 교육자료 / 사용 가이드

**최종 업데이트:** 2026-03-21

---

## 1. 학생용 사용법

### 녹음하기
1. **https://cls-recorder.netlify.app** 접속
2. 빨간 **"녹음 시작"** 버튼 클릭
3. 마이크 권한 허용 (최초 1회)
4. 스피킹 과제 녹음
5. 완료 시 **"녹음 정지"** 버튼 클릭

### 제출하기
6. 이름 입력란에 **본인 이름** 입력
7. **"저장 및 공유하기"** 버튼 클릭
8. 카카오톡 등으로 공유하거나, 기기에 자동 저장

### 앱으로 설치하기 (선택)
- **Android:** 브라우저에서 접속 → 메뉴(⋮) → "홈 화면에 추가"
- **iPhone:** Safari에서 접속 → 공유(↑) → "홈 화면에 추가"

---

## 2. 교사용 관리 가이드

### Google Sheets 확인
- 학생이 녹음을 제출하면 자동으로 Google Sheets에 기록됩니다
- **기록 항목:** 제출시각, 학생이름, 녹음시간, 음성인식 텍스트

### STT (음성인식) 특징
- 다국어 자동 감지 (한국어 → 한글, 영어 → 영문, 일본어 → 일문)
- Whisper large-v3 모델 사용 (높은 정확도)
- 녹음 완료 후 자동으로 백그라운드 처리

---

## 3. 관리자용 기술 가이드

### 사이트 관리
- **Netlify 대시보드:** https://app.netlify.com/projects/cls-recorder
- **GitHub 저장소:** https://github.com/eunchooshin/clsRecorder

### 환경변수 설정/변경
1. Netlify 대시보드 접속
2. Site configuration → Environment variables
3. `GROQ_API_KEY` 값 확인/수정

### Google Sheets URL 변경
1. `config.js` 파일 수정
2. `MY_GOOGLE_SHEET_URL` 값을 새 Apps Script URL로 교체
3. GitHub에 push → 자동 배포

### GROQ API 키 발급
1. https://console.groq.com 접속
2. Google/GitHub 계정으로 로그인
3. API Keys 메뉴에서 새 키 생성
4. `gsk_`로 시작하는 키를 Netlify 환경변수에 등록

### 수동 배포 방법
```bash
cd clsRecorder_A
npx netlify deploy --prod --dir=.
```

### 트러블슈팅

| 증상 | 원인 | 해결 |
|------|------|------|
| STT 결과가 비어있음 | GROQ_API_KEY 미설정 | Netlify 환경변수 확인 |
| 마이크 작동 안 함 | 브라우저 권한 차단 | 브라우저 설정에서 마이크 허용 |
| 시트에 기록 안 됨 | Apps Script URL 오류 | config.js의 URL 확인 |
| STT가 영어로 번역됨 | 모델/API 설정 오류 | transcribe.js에서 모델 확인 (whisper-large-v3) |
| 가로 스크롤 발생 | CSS overflow 문제 | body에 `overflow: hidden` 확인 |

---

## 4. 업데이트 이력

| 날짜 | 변경 내용 |
|------|-----------|
| 2026-03-21 | 프로젝트 최초 완성 |
| 2026-03-21 | STT 모델 whisper-large-v3로 확정 |
| 2026-03-21 | 다국어 자동감지 (한/영/일) 지원 |
| 2026-03-21 | Native FormData 방식으로 STT 안정화 |
| 2026-03-21 | manifest.json 설명 문구 변경 |
| 2026-03-21 | GitHub 업로드 + Netlify 연동 완료 |
