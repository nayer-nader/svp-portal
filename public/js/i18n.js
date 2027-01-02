/* Nayer Nader was coding here
   SVP Abo El-Dardaa Marks Portal  |  (c) 2026 Nayer Nader */
/* Tiny bilingual (EN / AR) layer with RTL support. */
const KEY = "svp.lang", THEME = "svp.theme";

export const dict = {
  en: {
    schoolName: "Saint Vincent de Paul School", schoolPlace: "Abo El-Dardaa, Alexandria",
    portal: "Student marks portal", signInTitle: "Welcome back",
    signInSub: "Sign in with the user name and password given by the school to see your marks.",
    username: "User name", usernamePh: "e.g. 4Pr1A", password: "Password", show: "Show", hide: "Hide",
    remember: "Keep me signed in on this device", signIn: "Sign in", signingIn: "Signing in...",
    help: "Lost your details? Please contact the school office.",
    errCreds: "User name or password is not correct. Please check and try again.",
    errEmpty: "Enter your user name and password.",
    errNet: "Cannot reach the server. Check your internet connection.",
    errMany: "Too many attempts. Please wait a moment before trying again.",
    errLocked: "Too many wrong attempts. You can try again in {s} seconds.",
    errDisabled: "This account is disabled. Please contact the school.",
    errGeneric: "Something went wrong. Please try again.",
    errNoData: "Your marks are not available yet. Please contact the school.",
    errRules: "Access denied. The school has not finished setting up the database rules.",
    signOut: "Sign out", print: "Print report", theme: "Switch theme", language: "العربية",
    hello: "Hello", year: "Academic year", class: "Class", no: "No.", grade: "Grade",
    primary: "Primary", preparatory: "Preparatory", gradeN: "Grade {n}",
    period: "Period", month1: "Month 1", month2: "Month 2", month3: "Month 3", month4: "Month 4",
    term1: "Term 1", term2: "Term 2", monthly: "Monthly tests", terms: "Terms",
    average: "Average", best: "Strongest subject", focus: "Needs attention", trend: "Change",
    vsPrev: "vs previous", allGood: "All subjects above {n}%", subjects: "Subjects",
    progress: "Progress through the year", progressSub: "Average percentage in each period",
    heatmap: "Subjects across the year", heatmapSub: "Every mark in one glance",
    result: "Result", pass: "Pass", fail: "Fail", total: "Total", totalL: "Total (languages)",
    outOf: "out of", noPeriods: "No marks have been published yet.", updated: "Last updated",
    scoreLabel: "Mark", legendLow: "Low", legendHigh: "High", idleWarn: "You were signed out after a period of inactivity.",
    celebrate: "Outstanding work!", footer: "Marks shown here are for information. The signed school report remains the official record.",
    notFound: "Page not found", notFoundSub: "The page you are looking for does not exist.", backHome: "Back to sign in",
    changePw: "Change password", currentPw: "Current password", newPw: "New password", confirmPw: "Confirm new password", save: "Save", cancel: "Cancel",
    pwShort: "The new password must be at least 6 characters.", pwMismatch: "The two new passwords do not match.", pwSame: "Please choose a different password.",
    pwWrong: "The current password is not correct.", pwDone: "Password updated successfully.", pwRecent: "For security, please sign out, sign in again and retry.",
    balance: "Balance of subjects", balanceSub: "This period compared with the previous one", nowLegend: "Now", prevLegend: "Previous",
    insights: "Smart insights", insightsSub: "Written automatically from your marks",
    insExcellent: "Excellent overall performance - keep it up!", insVG: "Very good results across the board.", insGood: "Good results, with room to reach the next level.",
    insAcc: "Passing level. A little extra practice can lift these marks.", insWeak: "Marks are low this period. Extra support in the weaker subjects is recommended.",
    insBest: "{s} is the strongest subject ({p}%).", insUp: "{s} improved by {d} points compared with {prev}.", insDown: "{s} dropped by {d} points compared with {prev} - worth a review.",
    insFocus: "{s} needs attention ({p}%).", insSteady: "Results are steady compared with {prev}.",
    credit: "Crafted by Nayer Nader", sigTeacher: "Class teacher", sigParent: "Parent signature", allStudents: "All students",
    adminTitle: "School overview", adminSub: "Marks of every student, live from the database", students: "Students", all: "All",
    stage: "Stage", search: "Search name or user name", selAvg: "Average of selection", topStudent: "Top student", belowN: "Below {n}%",
    exportCsv: "Export CSV", open: "Open", rank: "#", sName: "Student", sAvg: "Average", sGrade: "Grade", sClass: "Class", sStatus: "Result",
    noMatch: "No students match these filters.", adminOnly: "This page is for school staff only.", showing: "Showing {a} of {b}", noMarks: "No marks",
    smartTitle: "Smart chart", smartSub: "Every subject across the year. Hover to compare, click a period to switch, tap a subject to hide or show it.", avgLine: "Average", resetAll: "Show all",
    snapshot: "Snapshot", sortBy: "Sort subjects", sort_def: "Default", sort_high: "Highest", sort_low: "Lowest", capsOn: "Caps Lock is on", dist: "Performance distribution",
    reportCard: "Report card", printCards: "Print class report cards", backBtn: "Back", printNow: "Print / Save as PDF", cardsCount: "{n} report card(s)",
    skipped: "{n} student(s) have no marks for this report and were skipped", kind_months: "Monthly tests", kind_term1: "Term 1", kind_term2: "Term 2 (final result)",
    howToPdf: "In the print window choose destination \"Save as PDF\", paper A4, margins None. Every student gets one page.",
    feat1: "Live marks", feat2: "Official report cards", feat3: "Smart insights",
    chooseExam: "Choose the month or term", tabCard: "Report card", tabAnalysis: "Result analysis", tabProgress: "Progress over the year", printPdf: "Print / Save PDF",
    cardHint: "This is the report card of {p}, just like the paper one.", anSub: "A simple explanation of this result", subjByS: "Subject by subject",
    howRead: "The bar shows how close the mark is to the full mark.", progTitle: "How is the level changing?", progSub: "Each bar is one exam. Taller is better.",
    allSubjects: "All subjects (average)", showFor: "Show", passLine: "Pass level",
    trendUp: "Up {d} points compared with {prev}.", trendDown: "Down {d} points compared with {prev}.", trendSame: "About the same as {prev}.",
    trendFirst: "This is the first result. Come back after the next exam to see the change.", c_percent: "Percentage",
    uploadBtn: "Upload results (Excel)", upTitle: "Upload results to the website", upSub: "Drop the school Excel files here. Every grade can be in the same upload.",
    upStep1: "1. Choose files", upStep2: "2. Check", upStep3: "3. Publish", dropHere: "Drop Excel files here", orBrowse: "or click to choose files", upReading: "Reading files...",
    upFound: "{n} students found", upWarn: "Notes", upErr: "Problems (these students will be skipped)", upPublish: "Publish to the website", upPublishing: "Publishing {a} of {b}...",
    upDone: "Done", upResult: "{c} new accounts created, {u} students updated, {f} failed.", upAgain: "Upload more files", upFailedList: "Failed students",
    upLimit: "Google limits new accounts per hour. Wait about an hour, then upload the same files again - students already done are kept.",
    upRules: "The database rules do not allow staff to write yet. Publish the latest firestore.rules file (see the guide), then try again.",
    upNewPw: "New students get the password written in Excel. Existing students keep their current password.", upBadFile: "Could not read this file", upNoFiles: "No students found in these files.", upRemove: "Remove",
    f_score: "Mark", f_act: "Activities", f_finalExam: "Final exam", f_total: "Total", f_evaluation: "Evaluation",
    f_term1: "Term 1", f_term2: "Term 2", f_semester1: "Semester 1", f_semester2: "Semester 2",
    f_term2_act: "Activities", f_term2_finalExam: "Final exam", f_term2_total: "Term 2 total", f_score_year: "Year score",
    s_arabic: "Arabic", s_foreignLang1: "Foreign language 1", s_foreignLangHighLevel: "Foreign language (high level)",
    s_foreignLang2: "Foreign language 2", s_maths: "Maths", s_science: "Science", s_sStudies: "Social studies",
    s_infoTech: "Information technology", s_art: "Art", s_religion: "Religion", s_profSkills: "Professional skills",
    e_excellent: "Excellent", e_verygood: "Very good", e_good: "Good", e_accepted: "Accepted", e_weak: "Weak",
    cardLang: "Card language", c_report: "REPORT CARD", c_studentName: "Student name", c_arName: "Arabic name", c_stage: "Stage", c_grade: "Grade", c_class: "Class", c_studentNo: "Student no.",
    c_user: "User name", c_birth: "Date of birth", c_gender: "Gender", c_nat: "Nationality", c_rel: "Religion", c_seat: "Seat no.", c_abs: "Absences (days)", c_subject: "Subject", c_eval: "Evaluation",
    c_year: "Academic year", c_avg: "Average", c_level: "Level", c_total: "Total", c_totalL: "Total (languages)", c_nsub: "Subjects", c_result: "Result", c_pass: "Pass", c_tcomment: "Teacher's comment",
    c_teacher: "Class teacher", c_principal: "Principal", c_parent: "Parent", c_stamp: "School stamp", c_issued: "Issued", c_ref: "Ref.", c_mark: "Mark", c_p_months: "Monthly tests", c_p_term1: "Term 1", c_p_term2: "Term 2 - Final result",
    c_rem_excellent: "Outstanding performance. Keep up the excellent work!", c_rem_verygood: "Very good results. A little more effort will reach excellence.", c_rem_good: "Good results. Regular revision will lift them further.",
    c_rem_accepted: "Satisfactory. More practice is needed in the weaker subjects.", c_rem_weak: "Below the expected level. Extra support and close follow-up are recommended."
  },
  fr: {
    schoolName: "École Saint Vincent de Paul", schoolPlace: "Abou El-Dardaa, Alexandrie",
    portal: "Portail des notes des élèves", signInTitle: "Bon retour",
    signInSub: "Connectez-vous avec l'identifiant et le mot de passe remis par l'école pour consulter vos notes.",
    username: "Identifiant", usernamePh: "ex. 4Pr1A", password: "Mot de passe", show: "Afficher", hide: "Masquer",
    remember: "Rester connecté sur cet appareil", signIn: "Se connecter", signingIn: "Connexion...",
    help: "Identifiants perdus ? Veuillez contacter le secrétariat de l'école.",
    errCreds: "Identifiant ou mot de passe incorrect. Vérifiez et réessayez.",
    errEmpty: "Saisissez votre identifiant et votre mot de passe.",
    errNet: "Impossible de joindre le serveur. Vérifiez votre connexion Internet.",
    errMany: "Trop de tentatives. Patientez un instant avant de réessayer.",
    errLocked: "Trop d'erreurs. Vous pourrez réessayer dans {s} secondes.",
    errDisabled: "Ce compte est désactivé. Veuillez contacter l'école.",
    errGeneric: "Une erreur est survenue. Veuillez réessayer.",
    errNoData: "Vos notes ne sont pas encore disponibles. Veuillez contacter l'école.",
    errRules: "Accès refusé. L'école n'a pas terminé la configuration des règles de la base de données.",
    signOut: "Se déconnecter", print: "Imprimer", theme: "Changer de thème", language: "Français",
    hello: "Bonjour", year: "Année scolaire", class: "Classe", no: "N°", grade: "Niveau",
    primary: "Primaire", preparatory: "Préparatoire", gradeN: "Niveau {n}",
    period: "Période", month1: "Mois 1", month2: "Mois 2", month3: "Mois 3", month4: "Mois 4",
    term1: "Semestre 1", term2: "Semestre 2", monthly: "Contrôles mensuels", terms: "Semestres",
    average: "Moyenne", best: "Matière la plus forte", focus: "À surveiller", trend: "Évolution",
    vsPrev: "par rapport au précédent", allGood: "Toutes les matières au-dessus de {n} %", subjects: "Matières",
    progress: "Progression sur l'année", progressSub: "Pourcentage moyen par période",
    heatmap: "Matières sur l'année", heatmapSub: "Toutes les notes en un coup d'œil",
    result: "Résultat", pass: "Admis(e)", fail: "Ajourné(e)", total: "Total", totalL: "Total (langues)",
    outOf: "sur", noPeriods: "Aucune note n'a encore été publiée.", updated: "Dernière mise à jour",
    scoreLabel: "Note", legendLow: "Faible", legendHigh: "Élevé", idleWarn: "Vous avez été déconnecté après une période d'inactivité.",
    celebrate: "Excellent travail !", footer: "Les notes affichées ici sont données à titre informatif. Le bulletin signé de l'école reste le document officiel.",
    notFound: "Page introuvable", notFoundSub: "La page que vous cherchez n'existe pas.", backHome: "Retour à la connexion",
    changePw: "Changer le mot de passe", currentPw: "Mot de passe actuel", newPw: "Nouveau mot de passe", confirmPw: "Confirmer le nouveau mot de passe", save: "Enregistrer", cancel: "Annuler",
    pwShort: "Le nouveau mot de passe doit contenir au moins 6 caractères.", pwMismatch: "Les deux nouveaux mots de passe ne correspondent pas.", pwSame: "Veuillez choisir un mot de passe différent.",
    pwWrong: "Le mot de passe actuel est incorrect.", pwDone: "Mot de passe mis à jour avec succès.", pwRecent: "Par sécurité, déconnectez-vous, reconnectez-vous puis réessayez.",
    balance: "Équilibre des matières", balanceSub: "Cette période comparée à la précédente", nowLegend: "Maintenant", prevLegend: "Précédent",
    insights: "Analyse intelligente", insightsSub: "Rédigée automatiquement à partir de vos notes",
    insExcellent: "Excellents résultats d'ensemble - continuez ainsi !", insVG: "Très bons résultats dans l'ensemble.", insGood: "Bons résultats, avec une marge pour passer au niveau supérieur.",
    insAcc: "Niveau suffisant. Un peu de pratique supplémentaire fera progresser ces notes.", insWeak: "Notes faibles sur cette période. Un soutien supplémentaire dans les matières les plus fragiles est recommandé.",
    insBest: "{s} est la matière la plus forte ({p} %).", insUp: "{s} a progressé de {d} points par rapport à {prev}.", insDown: "{s} a reculé de {d} points par rapport à {prev} - à revoir.",
    insFocus: "{s} demande de l'attention ({p} %).", insSteady: "Résultats stables par rapport à {prev}.",
    credit: "Conçu par Nayer Nader", sigTeacher: "Professeur principal", sigParent: "Signature du parent", allStudents: "Tous les élèves",
    adminTitle: "Vue d'ensemble de l'école", adminSub: "Les notes de chaque élève, en direct depuis la base de données", students: "Élèves", all: "Tous",
    stage: "Cycle", search: "Rechercher un nom ou un identifiant", selAvg: "Moyenne de la sélection", topStudent: "Meilleur élève", belowN: "Sous {n} %",
    exportCsv: "Exporter en CSV", open: "Ouvrir", rank: "#", sName: "Élève", sAvg: "Moyenne", sGrade: "Niveau", sClass: "Classe", sStatus: "Résultat",
    noMatch: "Aucun élève ne correspond à ces filtres.", adminOnly: "Cette page est réservée au personnel de l'école.", showing: "Affichage de {a} sur {b}", noMarks: "Aucune note",
    smartTitle: "Graphique intelligent", smartSub: "Toutes les matières sur l'année. Survolez pour comparer, cliquez sur une période pour y accéder, touchez une matière pour la masquer ou l'afficher.", avgLine: "Moyenne", resetAll: "Tout afficher",
    snapshot: "Aperçu", sortBy: "Trier les matières", sort_def: "Par défaut", sort_high: "Plus haut", sort_low: "Plus bas", capsOn: "Verrouillage majuscules activé", dist: "Répartition des niveaux",
    reportCard: "Bulletin", printCards: "Imprimer les bulletins de la classe", backBtn: "Retour", printNow: "Imprimer / Enregistrer en PDF", cardsCount: "{n} bulletin(s)",
    skipped: "{n} élève(s) sans notes pour ce bulletin ont été ignoré(s)", kind_months: "Contrôles mensuels", kind_term1: "Semestre 1", kind_term2: "Semestre 2 (résultat final)",
    howToPdf: "Dans la fenêtre d'impression, choisissez « Enregistrer au format PDF », papier A4, marges Aucune. Chaque élève a sa page.",
    feat1: "Notes en direct", feat2: "Bulletins officiels", feat3: "Analyses intelligentes",
    chooseExam: "Choisissez le mois ou le semestre", tabCard: "Bulletin", tabAnalysis: "Analyse du résultat", tabProgress: "Progression sur l'année", printPdf: "Imprimer / PDF",
    cardHint: "Voici le bulletin de {p}, comme la version papier.", anSub: "Une explication simple de ce résultat", subjByS: "Matière par matière",
    howRead: "La barre montre la proximité de la note avec la note maximale.", progTitle: "Comment le niveau évolue-t-il ?", progSub: "Chaque barre est un contrôle. Plus haut, c'est mieux.",
    allSubjects: "Toutes les matières (moyenne)", showFor: "Afficher", passLine: "Seuil de réussite",
    trendUp: "En hausse de {d} points par rapport à {prev}.", trendDown: "En baisse de {d} points par rapport à {prev}.", trendSame: "À peu près comme {prev}.",
    trendFirst: "C'est le premier résultat. Revenez après le prochain contrôle pour voir l'évolution.", c_percent: "Pourcentage",
    uploadBtn: "Envoyer les résultats (Excel)", upTitle: "Envoyer les résultats sur le site", upSub: "Déposez ici les fichiers Excel de l'école. Tous les niveaux peuvent être envoyés ensemble.",
    upStep1: "1. Choisir les fichiers", upStep2: "2. Vérifier", upStep3: "3. Publier", dropHere: "Déposez les fichiers Excel ici", orBrowse: "ou cliquez pour choisir", upReading: "Lecture des fichiers...",
    upFound: "{n} élèves trouvés", upWarn: "Remarques", upErr: "Problèmes (ces élèves seront ignorés)", upPublish: "Publier sur le site", upPublishing: "Publication {a} sur {b}...",
    upDone: "Terminé", upResult: "{c} nouveaux comptes créés, {u} élèves mis à jour, {f} échecs.", upAgain: "Envoyer d'autres fichiers", upFailedList: "Élèves en échec",
    upLimit: "Google limite les nouveaux comptes par heure. Attendez environ une heure puis renvoyez les mêmes fichiers - les élèves déjà traités sont conservés.",
    upRules: "Les règles de la base n'autorisent pas encore le personnel à écrire. Publiez le dernier fichier firestore.rules (voir le guide) puis réessayez.",
    upNewPw: "Les nouveaux élèves reçoivent le mot de passe du fichier Excel. Les élèves existants gardent leur mot de passe actuel.", upBadFile: "Impossible de lire ce fichier", upNoFiles: "Aucun élève trouvé dans ces fichiers.", upRemove: "Retirer",
    f_score: "Note", f_act: "Activités", f_finalExam: "Examen final", f_total: "Total", f_evaluation: "Appréciation",
    f_term1: "Semestre 1", f_term2: "Semestre 2", f_semester1: "Semestre 1", f_semester2: "Semestre 2",
    f_term2_act: "Activités", f_term2_finalExam: "Examen final", f_term2_total: "Total semestre 2", f_score_year: "Note annuelle",
    s_arabic: "Arabe", s_foreignLang1: "Langue étrangère 1", s_foreignLangHighLevel: "Langue étrangère (niveau avancé)",
    s_foreignLang2: "Langue étrangère 2", s_maths: "Mathématiques", s_science: "Sciences", s_sStudies: "Études sociales",
    s_infoTech: "Informatique", s_art: "Arts plastiques", s_religion: "Religion", s_profSkills: "Compétences professionnelles",
    e_excellent: "Excellent", e_verygood: "Très bien", e_good: "Bien", e_accepted: "Passable", e_weak: "Insuffisant",
    cardLang: "Langue du bulletin", c_report: "BULLETIN DE NOTES", c_studentName: "Nom de l'élève", c_arName: "Nom en arabe", c_stage: "Cycle", c_grade: "Niveau", c_class: "Classe", c_studentNo: "N° d'élève",
    c_user: "Identifiant", c_birth: "Date de naissance", c_gender: "Sexe", c_nat: "Nationalité", c_rel: "Religion", c_seat: "N° de siège", c_abs: "Absences (jours)", c_subject: "Matière", c_eval: "Appréciation",
    c_year: "Année scolaire", c_avg: "Moyenne", c_level: "Niveau atteint", c_total: "Total", c_totalL: "Total (langues)", c_nsub: "Matières", c_result: "Résultat", c_pass: "Admis(e)", c_tcomment: "Commentaire de l'enseignant",
    c_teacher: "Professeur principal", c_principal: "Direction", c_parent: "Parent", c_stamp: "Cachet de l'école", c_issued: "Délivré le", c_ref: "Réf.", c_mark: "Note", c_p_months: "Contrôles mensuels", c_p_term1: "Semestre 1", c_p_term2: "Semestre 2 - Résultat final",
    c_rem_excellent: "Résultats remarquables. Continuez cet excellent travail !", c_rem_verygood: "Très bons résultats. Un petit effort de plus mènera à l'excellence.", c_rem_good: "Bons résultats. Des révisions régulières les feront progresser.",
    c_rem_accepted: "Résultats satisfaisants. Davantage de pratique est nécessaire dans les matières les plus faibles.", c_rem_weak: "Niveau inférieur à celui attendu. Un soutien supplémentaire et un suivi attentif sont recommandés."
  },

  ar: {
    schoolName: "مدرسة سان فنسان دي بول", schoolPlace: "أبي الدرداء، الإسكندرية",
    portal: "بوابة درجات الطلاب", signInTitle: "أهلاً بعودتك",
    signInSub: "سجّل الدخول باسم المستخدم وكلمة المرور اللذين سلّمتهما المدرسة لعرض درجاتك.",
    username: "اسم المستخدم", usernamePh: "مثال: 4Pr1A", password: "كلمة المرور", show: "إظهار", hide: "إخفاء",
    remember: "ابقَ متصلاً على هذا الجهاز", signIn: "تسجيل الدخول", signingIn: "جارٍ تسجيل الدخول...",
    help: "هل فقدت بياناتك؟ يرجى التواصل مع إدارة المدرسة.",
    errCreds: "اسم المستخدم أو كلمة المرور غير صحيحة. تحقق منها وحاول مرة أخرى.",
    errEmpty: "اكتب اسم المستخدم وكلمة المرور.",
    errNet: "تعذّر الاتصال بالخادم. تحقق من اتصالك بالإنترنت.",
    errMany: "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.",
    errLocked: "محاولات خاطئة كثيرة. يمكنك المحاولة بعد {s} ثانية.",
    errDisabled: "هذا الحساب معطّل. يرجى التواصل مع المدرسة.",
    errGeneric: "حدث خطأ ما. حاول مرة أخرى.",
    errNoData: "درجاتك غير متاحة بعد. يرجى التواصل مع المدرسة.",
    errRules: "تم رفض الوصول. لم تكتمل بعد إعدادات قاعدة البيانات.",
    signOut: "تسجيل الخروج", print: "طباعة التقرير", theme: "تغيير المظهر", language: "English",
    hello: "مرحباً", year: "العام الدراسي", class: "الفصل", no: "رقم", grade: "الصف",
    primary: "الابتدائية", preparatory: "الإعدادية", gradeN: "الصف {n}",
    period: "الفترة", month1: "الشهر الأول", month2: "الشهر الثاني", month3: "الشهر الثالث", month4: "الشهر الرابع",
    term1: "الفصل الأول", term2: "الفصل الثاني", monthly: "اختبارات الشهور", terms: "الفصول الدراسية",
    average: "المتوسط", best: "أقوى مادة", focus: "تحتاج اهتماماً", trend: "التغيّر",
    vsPrev: "عن السابق", allGood: "كل المواد فوق {n}%", subjects: "المواد",
    progress: "التقدّم خلال العام", progressSub: "متوسط النسبة المئوية في كل فترة",
    heatmap: "المواد على مدار العام", heatmapSub: "كل الدرجات في نظرة واحدة",
    result: "النتيجة", pass: "ناجح", fail: "راسب", total: "المجموع", totalL: "مجموع اللغات",
    outOf: "من", noPeriods: "لم يتم نشر أي درجات بعد.", updated: "آخر تحديث",
    scoreLabel: "الدرجة", legendLow: "منخفض", legendHigh: "مرتفع", idleWarn: "تم تسجيل خروجك بعد فترة من عدم النشاط.",
    celebrate: "عمل رائع!", footer: "الدرجات المعروضة هنا للاطلاع. تبقى شهادة المدرسة الموقّعة هي السجل الرسمي.",
    notFound: "الصفحة غير موجودة", notFoundSub: "الصفحة التي تبحث عنها غير موجودة.", backHome: "العودة لتسجيل الدخول",
    changePw: "تغيير كلمة المرور", currentPw: "كلمة المرور الحالية", newPw: "كلمة المرور الجديدة", confirmPw: "تأكيد كلمة المرور الجديدة", save: "حفظ", cancel: "إلغاء",
    pwShort: "يجب أن تكون كلمة المرور الجديدة 6 أحرف على الأقل.", pwMismatch: "كلمتا المرور الجديدتان غير متطابقتين.", pwSame: "اختر كلمة مرور مختلفة.",
    pwWrong: "كلمة المرور الحالية غير صحيحة.", pwDone: "تم تحديث كلمة المرور بنجاح.", pwRecent: "لأسباب أمنية، سجّل الخروج ثم ادخل مرة أخرى وأعد المحاولة.",
    balance: "توازن المواد", balanceSub: "هذه الفترة مقارنةً بالسابقة", nowLegend: "الآن", prevLegend: "السابقة",
    insights: "ملاحظات ذكية", insightsSub: "مكتوبة تلقائياً من درجاتك",
    insExcellent: "أداء عام ممتاز - واصل هذا التميز!", insVG: "نتائج جيدة جداً في جميع المواد.", insGood: "نتائج جيدة، وهناك مجال للوصول إلى المستوى الأعلى.",
    insAcc: "مستوى النجاح. قليل من التدريب الإضافي سيرفع هذه الدرجات.", insWeak: "الدرجات منخفضة في هذه الفترة. يُنصح بدعم إضافي في المواد الأضعف.",
    insBest: "{s} هي أقوى مادة ({p}%).", insUp: "تحسّنت {s} بمقدار {d} نقطة مقارنةً بـ {prev}.", insDown: "انخفضت {s} بمقدار {d} نقطة مقارنةً بـ {prev} - تستحق المراجعة.",
    insFocus: "{s} تحتاج إلى اهتمام ({p}%).", insSteady: "النتائج مستقرة مقارنةً بـ {prev}.",
    credit: "Crafted by Nayer Nader", sigTeacher: "مدرس الفصل", sigParent: "توقيع ولي الأمر", allStudents: "كل الطلاب",
    adminTitle: "نظرة عامة على المدرسة", adminSub: "درجات كل الطلاب مباشرة من قاعدة البيانات", students: "الطلاب", all: "الكل",
    stage: "المرحلة", search: "ابحث بالاسم أو اسم المستخدم", selAvg: "متوسط المجموعة المحددة", topStudent: "الأول", belowN: "أقل من {n}%",
    exportCsv: "تصدير CSV", open: "فتح", rank: "#", sName: "الطالب", sAvg: "المتوسط", sGrade: "الصف", sClass: "الفصل", sStatus: "النتيجة",
    noMatch: "لا يوجد طلاب مطابقون لهذه الفلاتر.", adminOnly: "هذه الصفحة لموظفي المدرسة فقط.", showing: "عرض {a} من {b}", noMarks: "لا توجد درجات",
    smartTitle: "الرسم الذكي", smartSub: "كل المواد على مدار العام. مرّر للمقارنة، اضغط على فترة للانتقال إليها، واضغط على مادة لإخفائها أو إظهارها.", avgLine: "المتوسط", resetAll: "إظهار الكل",
    snapshot: "لقطة", sortBy: "ترتيب المواد", sort_def: "الافتراضي", sort_high: "الأعلى", sort_low: "الأقل", capsOn: "زر Caps Lock مفعّل", dist: "توزيع المستويات",
    reportCard: "شهادة الدرجات", printCards: "طباعة شهادات الفصل", backBtn: "رجوع", printNow: "طباعة / حفظ PDF", cardsCount: "{n} شهادة",
    skipped: "{n} طالب بلا درجات في هذا التقرير وتم تجاوزهم", kind_months: "اختبارات الشهور", kind_term1: "الفصل الأول", kind_term2: "الفصل الثاني (النتيجة النهائية)",
    howToPdf: "في نافذة الطباعة اختر الوجهة \"حفظ كـ PDF\" والورق A4 والهوامش بلا. كل طالب في صفحة مستقلة.",
    feat1: "درجات مباشرة", feat2: "شهادات رسمية", feat3: "ملاحظات ذكية",
    chooseExam: "اختر الشهر أو الترم", tabCard: "الشهادة", tabAnalysis: "تحليل النتيجة", tabProgress: "تطور المستوى", printPdf: "طباعة / حفظ PDF",
    cardHint: "هذه شهادة {p} تماماً مثل الشهادة الورقية.", anSub: "شرح مبسّط لهذه النتيجة", subjByS: "مادة بمادة",
    howRead: "الشريط يوضح مدى قرب الدرجة من الدرجة النهائية.", progTitle: "كيف يتغيّر المستوى؟", progSub: "كل عمود يمثل اختباراً. كلما ارتفع العمود كان أفضل.",
    allSubjects: "كل المواد (المتوسط)", showFor: "عرض", passLine: "حد النجاح",
    trendUp: "ارتفع {d} نقطة مقارنةً بـ {prev}.", trendDown: "انخفض {d} نقطة مقارنةً بـ {prev}.", trendSame: "مستقر تقريباً مقارنةً بـ {prev}.",
    trendFirst: "هذه أول نتيجة. عُد بعد الاختبار القادم لترى التغيّر.", c_percent: "النسبة",
    uploadBtn: "رفع النتائج (Excel)", upTitle: "رفع النتائج إلى الموقع", upSub: "اسحب ملفات الإكسل الخاصة بالمدرسة هنا. يمكن رفع كل الصفوف معاً.",
    upStep1: "١. اختر الملفات", upStep2: "٢. راجع", upStep3: "٣. انشر", dropHere: "اسحب ملفات الإكسل هنا", orBrowse: "أو اضغط لاختيار الملفات", upReading: "جارٍ قراءة الملفات...",
    upFound: "تم العثور على {n} طالب", upWarn: "ملاحظات", upErr: "مشاكل (سيتم تجاوز هؤلاء الطلاب)", upPublish: "نشر على الموقع", upPublishing: "جارٍ النشر {a} من {b}...",
    upDone: "تم", upResult: "تم إنشاء {c} حساب جديد وتحديث {u} طالب وفشل {f}.", upAgain: "رفع ملفات أخرى", upFailedList: "الطلاب الذين فشلوا",
    upLimit: "تضع جوجل حداً لإنشاء الحسابات الجديدة كل ساعة. انتظر نحو ساعة ثم ارفع الملفات نفسها - الطلاب الذين تم رفعهم محفوظون.",
    upRules: "قواعد قاعدة البيانات لا تسمح للإدارة بالكتابة بعد. انشر أحدث ملف firestore.rules (راجع الدليل) ثم أعد المحاولة.",
    upNewPw: "الطلاب الجدد يأخذون كلمة المرور المكتوبة في الإكسل. والطلاب الحاليون يحتفظون بكلمة مرورهم الحالية.", upBadFile: "تعذّرت قراءة هذا الملف", upNoFiles: "لا يوجد طلاب في هذه الملفات.", upRemove: "إزالة",
    f_score: "الدرجة", f_act: "الأنشطة", f_finalExam: "الامتحان النهائي", f_total: "المجموع", f_evaluation: "التقدير",
    f_term1: "الفصل الأول", f_term2: "الفصل الثاني", f_semester1: "الفصل 1", f_semester2: "الفصل 2",
    f_term2_act: "الأنشطة", f_term2_finalExam: "الامتحان النهائي", f_term2_total: "مجموع الفصل الثاني", f_score_year: "درجة العام",
    s_arabic: "اللغة العربية", s_foreignLang1: "اللغة الأجنبية الأولى", s_foreignLangHighLevel: "اللغة الأجنبية (مستوى رفيع)",
    s_foreignLang2: "اللغة الأجنبية الثانية", s_maths: "الرياضيات", s_science: "العلوم", s_sStudies: "الدراسات الاجتماعية",
    s_infoTech: "تكنولوجيا المعلومات", s_art: "التربية الفنية", s_religion: "التربية الدينية", s_profSkills: "المهارات المهنية",
    e_excellent: "ممتاز", e_verygood: "جيد جداً", e_good: "جيد", e_accepted: "مقبول", e_weak: "ضعيف",
    cardLang: "لغة الشهادة", c_report: "شهادة بيان الدرجات", c_studentName: "اسم الطالب", c_arName: "الاسم بالعربية", c_stage: "المرحلة", c_grade: "الصف", c_class: "الفصل", c_studentNo: "رقم الطالب",
    c_user: "اسم المستخدم", c_birth: "تاريخ الميلاد", c_gender: "النوع", c_nat: "الجنسية", c_rel: "الديانة", c_seat: "رقم الجلوس", c_abs: "أيام الغياب", c_subject: "المادة", c_eval: "التقدير",
    c_year: "العام الدراسي", c_avg: "المتوسط", c_level: "المستوى", c_total: "المجموع", c_totalL: "مجموع اللغات", c_nsub: "المواد", c_result: "النتيجة", c_pass: "ناجح", c_tcomment: "تعليق المعلم",
    c_teacher: "مدرس الفصل", c_principal: "مدير المدرسة", c_parent: "ولي الأمر", c_stamp: "ختم المدرسة", c_issued: "تاريخ الإصدار", c_ref: "المرجع", c_mark: "الدرجة", c_p_months: "اختبارات الشهور", c_p_term1: "الفصل الأول", c_p_term2: "الفصل الثاني - النتيجة النهائية",
    c_rem_excellent: "أداء متميز. واصل هذا التفوق الرائع!", c_rem_verygood: "نتائج جيدة جداً. قليل من الجهد الإضافي يصل بك إلى التميز.", c_rem_good: "نتائج جيدة. المراجعة المنتظمة سترفعها أكثر.",
    c_rem_accepted: "مستوى مقبول. يلزم مزيد من التدريب في المواد الأضعف.", c_rem_weak: "أقل من المستوى المطلوب. يُوصى بدعم إضافي ومتابعة دقيقة."
  }
};

export const LANGS = [["en", "EN", "English"], ["fr", "FR", "Français"], ["ar", "ع", "العربية"]];
const nav = (navigator.language || "").slice(0, 2).toLowerCase();
let lang = localStorage.getItem(KEY); if (!dict[lang]) lang = dict[nav] ? nav : "en";
export const getLang = () => lang;
export const t = (k, vars = {}) => {
  let s = (dict[lang][k] ?? dict.en[k] ?? k);
  for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
  return s;
};
export const tl = (l, k) => dict[l]?.[k] ?? dict.en[k] ?? k;       // translate into a specific language (used by the certificate)
export const num = (n, d = 1) => {            // Western digits in every language: they match the printed reports
  if (n == null || isNaN(n)) return "-";
  return (Math.round(n * 10 ** d) / 10 ** d).toString();
};
export const dateLocale = () => ({ ar: "ar-EG-u-nu-latn", fr: "fr-FR", en: "en-GB" }[lang]);
export function evalKey(v) { return String(v || "").toLowerCase().replace(/[^a-z]/g, ""); }
export const evalText = (v) => { const k = "e_" + evalKey(v); return dict[lang][k] ? t(k) : (v ?? ""); };
export const subjectText = (key, label) => { const k = "s_" + key; return dict[lang][k] ? t(k) : label; };
export const fieldText = (path) => { const k = "f_" + path.replace(/\./g, "_"); return dict[lang][k] ? t(k) : path.split(".").pop(); };

export function applyI18n(root = document) {
  document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  root.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
  root.querySelectorAll("[data-i18n-ph]").forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
  root.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute("aria-label", el.title); });
}
export function setLang(l, onChange) { if (!dict[l]) return; lang = l; localStorage.setItem(KEY, l); applyI18n(); onChange && onChange(); }

/** Renders the EN | FR | ع switcher into `el` and keeps it in sync. */
export function mountLangSwitch(el, onChange) {
  const draw = () => {
    el.className = "langsw"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Language");
    el.innerHTML = LANGS.map(([c, l, n]) => `<button type="button" data-l="${c}" lang="${c}" title="${n}" aria-pressed="${c === lang}">${l}</button>`).join("");
  };
  draw();
  el.onclick = (e) => { const b = e.target.closest("button"); if (b) setLang(b.dataset.l, () => { draw(); onChange && onChange(); }); };
}

/* ---- theme ---- */
export function initTheme() {
  const saved = localStorage.getItem(THEME);
  document.documentElement.dataset.theme = saved || "dark";
}
export function toggleTheme() {
  const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = n; localStorage.setItem(THEME, n);
}
