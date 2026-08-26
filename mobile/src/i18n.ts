export type Language = "en" | "rw";

const translations = {
    en: {
        dashboard: "My care dashboard", tracker: "Pregnancy tracker", tips: "Health tips", profile: "Profile",
        currentWeek: "Current week", noPregnancy: "Add your pregnancy dates to begin tracking.",
        startTracking: "Set up tracker", viewTips: "View this week's tips", signOut: "Sign out",
        trackerTitle: "Pregnancy tracker", lastPeriod: "First day of last period", dueDate: "Expected due date",
        save: "Save pregnancy dates", saved: "Pregnancy dates saved", tipsTitle: "Health tips",
        allCategories: "All topics", nutrition: "Nutrition", wellbeing: "Wellbeing", appointments: "Appointments", warning_signs: "Warning signs",
        loading: "Loading...", retry: "Try again", language: "Kinyarwanda", name: "Name", phone: "Phone",
    },
    rw: {
        dashboard: "Imiterere y'ubuzima bwanjye", tracker: "Gukurikirana inda", tips: "Inama z'ubuzima", profile: "Umwirondoro",
        currentWeek: "Icyumweru turimo", noPregnancy: "Shyiramo amatariki y'inda yawe kugira ngo utangire gukurikirana.",
        startTracking: "Tangira gukurikirana", viewTips: "Reba inama z'iki cyumweru", signOut: "Sohoka",
        trackerTitle: "Gukurikirana inda", lastPeriod: "Umunsi wa mbere w'imihango iheruka", dueDate: "Itariki uteganyirijwe kubyara",
        save: "Bika amatariki", saved: "Amatariki yabitswe", tipsTitle: "Inama z'ubuzima",
        allCategories: "Ibyiciro byose", nutrition: "Imirire", wellbeing: "Ubuzima bwiza", appointments: "Gahunda", warning_signs: "Ibimenyetso byo kwitondera",
        loading: "Birimo gutegurwa...", retry: "Ongera ugerageze", language: "English", name: "Amazina", phone: "Telefone",
    },
} as const;

export function strings(language: Language) {
    return translations[language];
}
