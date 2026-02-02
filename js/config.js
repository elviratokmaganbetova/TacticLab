// Конфигурация игры
export const CONFIG = {
    // Общие настройки
    game: {
        tournamentName: "Турнирный Путь",
        teamName: "Искра U16",
        matchCount: 5,
        difficultyLevel: 2 // 1-легкий, 2-средний, 3-сложный
    },
    
    // Настройки визуализации матча
    match: {
        simulationSpeed: {
            slow: 1,
            normal: 2,
            fast: 4
        },
        defaultSpeed: 2,
        highlightImportantEvents: true,
        show2DVisualization: true
    },
    
    // Настройки развития игроков
    development: {
        // Коэффициенты, влияющие на скорость развития
        trainingEfficiency: 1.0,
        matchExperienceWeight: 1.2,
        potentialGrowthFactor: 0.8,
        
        // Возрастные модификаторы (влияют на скорость развития)
        ageModifiers: {
            "U14": 1.3, // Более быстрое развитие
            "U16": 1.0, // Нормальное развитие
            "U18": 0.8  // Более медленное развитие
        }
    },
    
    // Настройки тактического редактора
    tactics: {
        // Доступные формации
        formations: [
            "4-4-2", "4-3-3", "3-5-2", "4-2-3-1", "5-3-2", "5-4-1"
        ],
        
        // Доступные роли игроков по позициям
        playerRoles: {
            goalkeeper: ["Классический вратарь", "Вратарь-свипер"],
            defender: ["Центральный защитник", "Либеро", "Латераль", "Вингбек", "Крайний защитник"],
            midfielder: ["Опорный полузащитник", "Центральный полузащитник", "Плеймейкер", "Вингер", "Инсайд"],
            forward: ["Центральный нападающий", "Оттянутый нападающий", "Таргетмен", "Инсайд форвард"]
        },
        
        // Командные инструкции - значения по умолчанию
        defaultTeamInstructions: {
            defenseLine: 5,     // 1-глубокая, 10-высокая
            pressing: 6,        // 1-низкий, 10-интенсивный
            width: 5,           // 1-узкая, 10-широкая
            tempo: 5,           // 1-медленный, 10-быстрый
            passingStyle: 5     // 1-короткие, 10-длинные
        }
    },
    
    // Настройки анализа
    analysis: {
        // Какие типы диаграмм и графиков отображать
        charts: {
            showPossessionTimeline: true,
            showShotsTimeline: true,
            showPassMap: true,
            showHeatmap: true,
            showxG: true
        },
        
        // Детализация аналитики
        detailLevel: 2 // 1-базовый, 2-средний, 3-продвинутый
    }
};