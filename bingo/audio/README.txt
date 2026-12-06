Adding tracks (no code change):
1) Put mp3 files in bingo/audio/<genre>/ : ballad, folk, trot, oldies, piano, asmr  (e.g. bingo/audio/trot/01.mp3)
2) List them in bingo/audio/tracks.json:
   {"tracks":[{"genre":"트로트","title":"곡 제목","file":"trot/01.mp3"}, ...]}
   genre = one of 발라드 팝 / 7080 포크 / 트로트 / 올드 팝 / 피아노 솔로 / ASMR (or its index 0-5)
3) When tracks.json is present it replaces the built-in sample list. Track 1 of Ballad pop is the temporary YouTube BGM unless you list your own.
Use only files you own or are licensed to use.
