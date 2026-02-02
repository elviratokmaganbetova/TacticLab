export const MATCHES = [
    {
        id: "match1",
        homeTeam: "Искра U16",
        awayTeam: "Динамо U16",
        date: "2023-09-15",
        result: {
            homeGoals: 2,
            awayGoals: 1
        },
        homeScorers: [
            {
                player: "Казбек Абдуллаев",
                playerId: 7,
                time: 23,
                assist: "Дамир Ахметов"
            },
            {
                player: "Тимур Нуржанов",
                playerId: 8,
                time: 67,
                assist: "Нурлан Касымов"
            }
        ],
        awayScorers: [
            {
                player: "Алишер Курманов",
                time: 55
            }
        ],
        keyEvents: [
            {
                type: "yellowCard",
                player: "Ерлан Сериков",
                time: 32,
                team: "home"
            },
            {
                type: "substitution",
                playerOut: "Рустем Бекенов",
                playerIn: "Марат Турсунов",
                time: 45,
                team: "home"
            },
            {
                type: "tacticalChange",
                change: "Переход на 5-4-1",
                time: 78,
                team: "home"
            }
        ],
        stats: {
            possession: {
                home: 58,
                away: 42
            },
            shots: {
                home: 15,
                away: 8
            },
            shotsOnTarget: {
                home: 7,
                away: 3
            },
            corners: {
                home: 6,
                away: 2
            },
            offsides: {
                home: 3,
                away: 1
            },
            fouls: {
                home: 10,
                away: 12
            },
            yellowCards: {
                home: 2,
                away: 1
            },
            redCards: {
                home: 0,
                away: 0
            },
            passes: {
                home: 423,
                away: 302
            },
            passAccuracy: {
                home: 85,
                away: 78
            },
            tackles: {
                home: 18,
                away: 22
            },
            interceptions: {
                home: 12,
                away: 9
            },
            duelWon: {
                home: 15,
                away: 12
            },
            formation: {
                home: "4-4-2 → 4-3-3 → 5-4-1",
                away: "4-2-3-1"
            }
        },
        timeline: {
            possession: [
                { time: "0'", home: 50, away: 50 },
                { time: "15'", home: 55, away: 45 },
                { time: "30'", home: 60, away: 40 },
                { time: "45'", home: 58, away: 42 },
                { time: "60'", home: 62, away: 38 },
                { time: "75'", home: 57, away: 43 },
                { time: "90'", home: 58, away: 42 }
            ],
            shots: [
                { time: "0-15'", home: 2, away: 1 },
                { time: "16-30'", home: 3, away: 0 },
                { time: "31-45'", home: 2, away: 2 },
                { time: "46-60'", home: 4, away: 1 },
                { time: "61-75'", home: 2, away: 3 },
                { time: "76-90'", home: 2, away: 1 }
            ]
        },
        playerRatings: [
            {
                id: 1,
                name: "Игорь Петров",
                position: "ВР",
                rating: 7.2,
                minutes: 90,
                goals: 0,
                assists: 0,
                shots: 0,
                passAccuracy: 92,
                duelsWon: 0,
                duelsTotal: 0,
                tackles: 0
            },
            {
                id: 2,
                name: "Иван Соколов",
                position: "ЦЗ",
                rating: 6.8,
                minutes: 90,
                goals: 0,
                assists: 0,
                shots: 0,
                passAccuracy: 87,
                duelsWon: 7,
                duelsTotal: 9,
                tackles: 3
            },
            {
                id: 3,
                name: "Дмитрий Орлов",
                position: "ЦЗ",
                rating: 8.1,
                minutes: 90,
                goals: 0,
                assists: 1,
                shots: 2,
                passAccuracy: 92,
                duelsWon: 6,
                duelsTotal: 8,
                tackles: 2
            },
            {
                id: 5,
                name: "Алексей Смирнов",
                position: "ЦП",
                rating: 7.9,
                minutes: 90,
                goals: 0,
                assists: 1,
                shots: 3,
                passAccuracy: 89,
                duelsWon: 3,
                duelsTotal: 5,
                tackles: 1
            },
            {
                id: 7,
                name: "Никита Волков",
                position: "ПФ",
                rating: 8.4,
                minutes: 90,
                goals: 1,
                assists: 0,
                shots: 4,
                passAccuracy: 83,
                duelsWon: 5,
                duelsTotal: 8,
                tackles: 0
            },
            {
                id: 8,
                name: "Михаил Козлов",
                position: "ЦП",
                rating: 7.5,
                minutes: 90,
                goals: 1,
                assists: 0,
                shots: 2,
                passAccuracy: 88,
                duelsWon: 4,
                duelsTotal: 6,
                tackles: 2
            }
        ],
        formationEfficiency: [
            {
                formation: "4-4-2",
                period: "0'-45'",
                stats: {
                    possession: 55,
                    shots: 6,
                    goals: 1,
                    xG: 1.2
                }
            },
            {
                formation: "4-3-3",
                period: "46'-77'",
                stats: {
                    possession: 62,
                    shots: 7,
                    goals: 1,
                    xG: 0.9
                }
            },
            {
                formation: "5-4-1",
                period: "78'-90'",
                stats: {
                    possession: 42,
                    shots: 2,
                    goals: 0,
                    xG: 0.2
                }
            }
        ],
        tacticalChanges: [
            {
                time: 46,
                change: "4-4-2 → 4-3-3",
                matchState: "1:0",
                effect: "Положительный (увеличение владения и создание голевого момента)"
            },
            {
                time: 60,
                change: "Инструкция \"Прессинговать выше\"",
                matchState: "1:0",
                effect: "Смешанный (более агрессивный отбор, но и пропущенный гол)"
            },
            {
                time: 78,
                change: "4-3-3 → 5-4-1",
                matchState: "2:1",
                effect: "Положительный (удержание преимущества)"
            }
        ]
    },
    
    {
        id: "match2",
        homeTeam: "Спартак U16",
        awayTeam: "Искра U16",
        date: "2023-09-22",
        result: {
            homeGoals: 0,
            awayGoals: 0
        },
        homeScorers: [],
        awayScorers: [],
        keyEvents: [
            {
                type: "yellowCard",
                player: "Михаил Козлов",
                time: 40,
                team: "away"
            },
            {
                type: "substitution",
                playerOut: "Андрей Новиков",
                playerIn: "Кирилл Попов",
                time: 65,
                team: "away"
            }
        ],
        stats: {
            possession: {
                home: 45,
                away: 55
            },
            shots: {
                home: 10,
                away: 12
            },
            shotsOnTarget: {
                home: 3,
                away: 4
            },
            corners: {
                home: 4,
                away: 7
            },
            offsides: {
                home: 2,
                away: 4
            },
            fouls: {
                home: 14,
                away: 9
            },
            yellowCards: {
                home: 3,
                away: 1
            },
            redCards: {
                home: 0,
                away: 0
            },
            passes: {
                home: 310,
                away: 380
            },
            passAccuracy: {
                home: 75,
                away: 83
            },
            tackles: {
                home: 20,
                away: 16
            },
            interceptions: {
                home: 14,
                away: 10
            },
            duelWon: {
                home: 18,
                away: 16
            },
            formation: {
                home: "4-5-1",
                away: "4-3-3"
            }
        }
    }
];