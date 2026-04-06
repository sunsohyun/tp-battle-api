const messages = {
    // 입장/퇴장
    join: (name) => `${name}님이 입장했습니다.`,
    leave: (name) => `${name}님이 퇴장했습니다.`,
    room_full: '방이 꽉 찼습니다.',

    // 게임 시작/종료
    game_start: '게임이 시작됩니다!',
    game_over: '게임이 종료되었습니다.',

    // 카운트다운
    countdown: (count) => `${count}`,

    // 라운드
    round_start: (round) => `${round}라운드 시작!`,
    round_over: (round) => `${round}라운드 종료!`,

    // 정답/오답
    correct: (name, time) => `${name}님 정답! (${time}초)`,
    wrong: (name) => `${name}님 오답. 다시 도전하세요!`,
    timeout: '시간 초과!',

    // 순위
    rank: (rank, name, score) => `${rank}위 ${name} - ${score}점`,
};

module.exports = messages;
