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
