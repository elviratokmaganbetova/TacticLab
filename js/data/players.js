export const PLAYERS = [
    // Вратари
    {
        id: 1,
        name: "Арман Нурланов",
        position: "ВР",
        birthDate: "2007-05-10",
        attributes: {
            physical: {
                acceleration: 65,
                speed: 60,
                stamina: 70,
                strength: 68,
                agility: 75,
                jumping: 72
            },
            technical: {
                handling: 73,
                reflexes: 76,
                diving: 74,
                kicking: 70,
                oneonones: 72,
                positioning: 75
            },
            mental: {
                concentration: 73,
                decisions: 72,
                composure: 70,
                leadership: 65,
                communication: 68
            }
        },
        potential: 4, 
        form: 90, 
        development: {
            lastMatch: {
                reflexes: 1,
                decisions: 2,
                positioning: 1
            }
        }
    },
    
    // Защитники
    {
        id: 2,
        name: "Ерлан Сериков",
        position: "ЦЗ",
        birthDate: "2007-03-22",
        attributes: {
            physical: {
                acceleration: 70,
                speed: 72,
                stamina: 75,
                strength: 78,
                agility: 65,
                jumping: 76
            },
            technical: {
                tackling: 75,
                marking: 73,
                heading: 77,
                passing: 65,
                technique: 60,
                positioning: 74
            },
            mental: {
                concentration: 72,
                decisions: 70,
                aggression: 75,
                teamwork: 73,
                bravery: 76
            }
        },
        potential: 3,
        form: 85,
        development: {
            lastMatch: {
                tackling: 2,
                positioning: -1,
                decisions: 1
            }
        }
    },
    {
        id: 3,
        name: "Нурлан Касымов",
        position: "ЦЗ",
        birthDate: "2007-07-15",
        attributes: {
            physical: {
                acceleration: 68,
                speed: 70,
                stamina: 77,
                strength: 76,
                agility: 65,
                jumping: 75
            },
            technical: {
                tackling: 76,
                marking: 74,
                heading: 73,
                passing: 68,
                technique: 65,
                positioning: 75
            },
            mental: {
                concentration: 74,
                decisions: 73,
                aggression: 72,
                teamwork: 75,
                bravery: 74
            }
        },
        potential: 4,
        form: 90,
        development: {
            lastMatch: {
                tackling: 1,
                marking: 2,
                decisions: 3
            }
        }
    },
    {
        id: 4,
        name: "Марат Турсунов",
        position: "ПЗ",
        birthDate: "2007-09-05",
        attributes: {
            physical: {
                acceleration: 78,
                speed: 80,
                stamina: 73,
                strength: 65,
                agility: 75,
                jumping: 70
            },
            technical: {
                tackling: 70,
                marking: 68,
                heading: 65,
                passing: 75,
                technique: 73,
                positioning: 72
            },
            mental: {
                concentration: 70,
                decisions: 74,
                aggression: 65,
                teamwork: 76,
                bravery: 68
            }
        },
        potential: 3,
        form: 88,
        development: {
            lastMatch: {
                passing: 1,
                technique: 2,
                decisions: 1
            }
        }
    },
    
    // Полузащитники
    {
        id: 5,
        name: "Дамир Ахметов",
        position: "ЦП",
        birthDate: "2007-04-12",
        attributes: {
            physical: {
                acceleration: 73,
                speed: 70,
                stamina: 80,
                strength: 65,
                agility: 72,
                jumping: 65
            },
            technical: {
                tackling: 65,
                passing: 78,
                technique: 75,
                vision: 80,
                dribbling: 70,
                finishing: 60
            },
            mental: {
                concentration: 75,
                decisions: 78,
                teamwork: 82,
                creativity: 77,
                workRate: 79
            }
        },
        potential: 5,
        form: 92,
        development: {
            lastMatch: {
                vision: 3,
                tactics: 2,
                passing: 1
            }
        }
    },
    {
        id: 7,
        name: "Казбек Абдуллаев",
        position: "ПФ",
        birthDate: "2007-11-20",
        attributes: {
            physical: {
                acceleration: 80,
                speed: 82,
                stamina: 75,
                strength: 68,
                agility: 78,
                jumping: 70
            },
            technical: {
                tackling: 55,
                passing: 72,
                technique: 76,
                vision: 70,
                dribbling: 78,
                finishing: 74
            },
            mental: {
                concentration: 70,
                decisions: 72,
                teamwork: 70,
                creativity: 75,
                workRate: 74
            }
        },
        potential: 4,
        form: 87,
        development: {
            lastMatch: {
                finishing: 4,
                positioning: 3,
                speed: 2
            }
        }
    },
    {
        id: 8,
        name: "Тимур Нуржанов",
        position: "ЦП",
        birthDate: "2008-02-10",
        attributes: {
            physical: {
                acceleration: 70,
                speed: 72,
                stamina: 78,
                strength: 74,
                agility: 65,
                jumping: 68
            },
            technical: {
                tackling: 72,
                passing: 75,
                technique: 70,
                vision: 72,
                dribbling: 65,
                finishing: 65
            },
            mental: {
                concentration: 73,
                decisions: 71,
                teamwork: 76,
                creativity: 68,
                workRate: 80
            }
        },
        potential: 3,
        form: 84,
        development: {
            lastMatch: {
                passing: 1,
                stamina: 2,
                teamwork: 2
            }
        }
    },
    {
        id: 10,
        name: "Рустем Бекенов",
        position: "АП",
        birthDate: "2007-08-05",
        attributes: {
            physical: {
                acceleration: 75,
                speed: 73,
                stamina: 70,
                strength: 65,
                agility: 78,
                jumping: 68
            },
            technical: {
                tackling: 60,
                passing: 76,
                technique: 79,
                vision: 77,
                dribbling: 75,
                finishing: 70
            },
            mental: {
                concentration: 72,
                decisions: 76,
                teamwork: 73,
                creativity: 80,
                workRate: 72
            }
        },
        potential: 4,
        form: 89,
        development: {
            lastMatch: {
                technique: 1,
                creativity: 2,
                vision: 2
            }
        }
    },
    
    // Нападающие
    {
        id: 9,
        name: "Аскар Жумабаев",
        position: "ЦН",
        birthDate: "2007-06-15",
        attributes: {
            physical: {
                acceleration: 78,
                speed: 80,
                stamina: 73,
                strength: 75,
                agility: 74,
                jumping: 76
            },
            technical: {
                passing: 68,
                technique: 73,
                vision: 70,
                dribbling: 74,
                finishing: 78,
                heading: 76
            },
            mental: {
                concentration: 75,
                decisions: 72,
                teamwork: 70,
                determination: 78,
                composure: 74
            }
        },
        potential: 4,
        form: 91,
        development: {
            lastMatch: {
                finishing: 2,
                decisions: 1,
                technique: 1
            }
        }
    },
    {
        id: 11,
        name: "Бауыржан Тлеулесов",
        position: "ЦН",
        birthDate: "2008-01-10",
        attributes: {
            physical: {
                acceleration: 80,
                speed: 82,
                stamina: 70,
                strength: 72,
                agility: 76,
                jumping: 75
            },
            technical: {
                passing: 65,
                technique: 70,
                vision: 68,
                dribbling: 73,
                finishing: 75,
                heading: 70
            },
            mental: {
                concentration: 70,
                decisions: 68,
                teamwork: 72,
                determination: 75,
                composure: 69
            }
        },
        potential: 3,
        form: 86,
        development: {
            lastMatch: {
                speed: 1,
                finishing: 2,
                determination: 1
            }
        }
    }
];