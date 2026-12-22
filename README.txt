BLUEMATE MVP v11 (static front end + 2 serverless endpoints)

/finance/  BLUEMATE 메이트 예약 (상품 2종, USDT / Stars)
/bingo/    아쿠아 이야기 (조수 발행 Stars 판매, My Office 음원 Stars)
/studio/   Studio (v10 그대로, 아직 MVP 기준으로 수정하지 않음)
/api/      create-invoice.js, webhook.js  (Vercel)

Stars 실결제를 켜려면:
1. 환경변수 BOT_TOKEN 설정 (BotFather 토큰, 절대 코드에 넣지 마세요)
2. 페이지에서 window.BM_CFG = {api:'/api', groupUrl:'<그룹 초대 링크>'} 설정
3. 봇 webhook을 /api/webhook 으로 지정
api가 없으면 결제는 "시뮬레이션"으로 표시됩니다.
검증 안 됨: 실제 토큰으로 돌려 보지 못했습니다.

이너 써클: INNER_CHAT_ID 환경변수(그룹 ID)를 넣으면 조수 발행 결제 후 봇이 1회용 초대 링크를 DM으로 보냅니다.
화면의 이너 써클 링크는 BM_CFG.innerUrl 로 설정하세요. 링크 보호는 서버(웹훅)에서만 가능합니다.

[v11.8] 광고주 수송선 (서버)
api/_lib.js         공통 (initData 검증, Upstash Redis REST, 텔레그램 호출, 포인트 비율)
api/create-invoice  adship-1000/5000/25000: 등록된 광고주만 결제 링크 발급
api/webhook         결제 기록, 이너 써클 링크, 광고주 수송선 생성(중복 수신 방지), 충전 공지
api/adship          list / claim  (그룹 가입 확인, 계정당 1회, 일일 상한, 풀 차감, 장부)
api/cron-announce   도착 공지. 몇 분마다 호출 필요 (Authorization: Bearer CRON_SECRET)
환경변수: BOT_TOKEN, KV_REST_API_URL, KV_REST_API_TOKEN (Upstash), ANNOUNCE_CHAT_ID, CRON_SECRET,
          ADV_REGISTRY ({"<광고주 텔레그램ID>":{"seat":0,"name":"..","chat":"-100..","url":"https://t.me/.."}}),
          PT_PER_STAR(기본 20, 제안값), PER_USER(기본 500, 제안값), DAILY_CAP(기본 3)
봇은 각 광고주 그룹과 공지 채널의 관리자여야 합니다 (getChatMember, 공지 발송).
검증 안 됨: 가짜 Redis/텔레그램으로만 테스트했고, 실제 서비스로는 돌려 보지 못했습니다.
