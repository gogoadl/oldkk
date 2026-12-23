export interface Word {
  word: string;
  year: number;
  answer: string;
  wrong: string[];
}

export interface Era {
  year: number;
  words: Word[];
}

export interface Verdict {
  year: number;
  grade: string;
  line: string;
  sub: string;
}

export const ERAS: Era[] = [
  { year: 2004, words: [
    { word: "즐", year: 2004, answer: "됐거든, 저리 가", wrong: ["즐거운 하루 보내", "즐겨찾기 해둠", "즉시 답장 바람"] },
    { word: "뷁", year: 2003, answer: "짜증 날 때 내는 소리", wrong: ["백 점 만점", "배고프다", "빨리 와"] },
  ] },
  { year: 2008, words: [
    { word: "지못미", year: 2008, answer: "지켜주지 못해 미안해", wrong: ["지금 못 미더워", "지각 못 참는 미친 사람", "지난번 못 한 미팅"] },
    { word: "안습", year: 2006, answer: "눈물 날 만큼 안타까움", wrong: ["안 습하고 쾌적함", "안면 습진", "안 하던 짓이 습관 됨"] },
  ] },
  { year: 2012, words: [
    { word: "멘붕", year: 2012, answer: "정신이 무너짐", wrong: ["멘토가 붕어빵 사줌", "맨날 붕 떠 있음", "멘트가 붕괴됨"] },
    { word: "차도남", year: 2010, answer: "차가운 도시 남자", wrong: ["차 없는 도시 남자", "차 태워 도와주는 남자", "차라리 도망간 남자"] },
  ] },
  { year: 2015, words: [
    { word: "낄끼빠빠", year: 2015, answer: "낄 때 끼고 빠질 때 빠져", wrong: ["아기가 아빠 부르는 소리", "끼니를 빠르게 해결함", "끼 부리다 빠꾸먹음"] },
    { word: "심쿵", year: 2015, answer: "심장이 쿵 할 만큼 설렘", wrong: ["심심해서 쿵쿵 뜀", "심하게 넘어짐", "심야에 쿵 소리 남"] },
  ] },
  { year: 2018, words: [
    { word: "갑분싸", year: 2018, answer: "갑자기 분위기 싸해짐", wrong: ["갑자기 분노해서 싸움", "갑이 분식 싸 옴", "값이 분명히 쌈"] },
    { word: "할많하않", year: 2018, answer: "할 말은 많지만 하지 않겠다", wrong: ["할인 많이 하지 않음", "할 일 많아서 하루가 없음", "할머니 많이 하셨잖아"] },
  ] },
  { year: 2021, words: [
    { word: "어쩔티비", year: 2021, answer: "어쩌라고, 가서 TV나 봐", wrong: ["어쩔 수 없이 TV 삼", "어제 그 TV 프로 봄?", "어쩌다 방송 출연함"] },
    { word: "머선129", year: 2021, answer: "무슨 일이고?", wrong: ["먼저 선 사람이 129번", "머리 선 자르는 데 12만 9천 원", "129번 버스가 멀리 섬"] },
  ] },
  { year: 2024, words: [
    { word: "럭키비키", year: 2024, answer: "나쁜 일도 오히려 운 좋다고 여김", wrong: ["복권 3등에 당첨됨", "행운의 비키니를 삼", "운 좋게 자리에 비킴"] },
    { word: "느좋", year: 2024, answer: "느낌 좋다", wrong: ["느린 게 좋다", "느끼해서 좋다", "느닷없이 좋아함"] },
  ] },
  { year: 2026, words: [
    { word: "야르", year: 2026, answer: "앗싸! 신난다!", wrong: ["야, 이리 와 봐", "야근하러 감", "약 올라 죽겠음"] },
    { word: "밤티", year: 2026, answer: "촌스럽고 어설픔", wrong: ["밤에 마시는 티", "밤새운 티가 남", "밤 맛 나는 디저트"] },
    { word: "책없쾌", year: 2026, answer: "책임 없는 쾌락", wrong: ["책상이 없어 쾌적함", "책 없이도 쾌활함", "책은 없고 쾌변함"] },
    { word: "라을라", year: 2026, answer: "하품을 성악처럼 하는 소리", wrong: ["라면 하나 더 끓여", "라디오 틀 때 하는 말", "라이벌을 놀리는 노래"] },
    { word: "L을 가져가", year: 2026, answer: "졌으니까 받아들여", wrong: ["L 사이즈로 주세요", "왼쪽으로 가져가", "사랑(Love)을 받아줘"] },
    { word: "영크크", year: 2026, answer: "유행을 잘 아는 젊은 감각", wrong: ["영 별로라서 웃김", "영어로 크게 웃음", "영원히 크지 않는 사람"] },
  ] },
];

// 마지막(최신) 시대에서 뽑는 문제 수. 나머지 시대는 1개씩
export const NEWEST_COUNT = 3;

// VERDICTS[i]: 앞에서 i개 시대까지만 아는 사람의 판정
export const VERDICTS: Verdict[] = [
  { year: 1999, grade: "화석", line: "아직 PC통신 접속 중", sub: "전화 오면 인터넷 끊김" },
  { year: 2004, grade: "원조 늙크크", line: "미니홈피에서 못 나오는 중", sub: "도토리 남았는지 확인하고 있음" },
  { year: 2008, grade: "원조 늙크크", line: "폴더폰 접는 소리 들림", sub: "문자 80바이트에 맞춰 씀" },
  { year: 2012, grade: "늙크크", line: "아직 게임 하트 보내는 중", sub: "받는 사람은 전부 차단함" },
  { year: 2015, grade: "늙크크", line: "셀카봉 들고 서 있음", sub: "하나 둘 셋 김치" },
  { year: 2018, grade: "예비 늙크크", line: "아직 인싸 아싸 따지는 중", sub: "그거 따지면 늙크크임" },
  { year: 2021, grade: "예비 늙크크", line: "달고나 핥다가 멈춤", sub: "본인은 최신인 줄 앎" },
  { year: 2024, grade: "반영크크", line: "두바이 초콜릿 줄 서는 중", sub: "한 끗 차이로 늙는 중" },
  { year: 2026, grade: "영크크", line: "판독 결과 이상 없음. 야르", sub: "자랑하는 순간 늙크크임" },
];

// 최신 말은 다 알고 옛날 말은 하나도 모르는 사람
export const KID = { grade: "찐 영크크", line: "옛날 말은 하나도 모름", sub: "태어나기 전이라 그럼" };
