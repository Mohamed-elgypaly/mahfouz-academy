// src/config/i18n.js

const DICTIONARY = {
  en: {
    // Shared / Common Elements
    "brand_name": "Mahfouz",
    "portal_subtitle": "Islamic Quran Academy",
    "firebase_connected": "Firebase Connected",
    "firebase_sandbox": "Firebase Sandbox Fallback",
    "day_su": "Su",
    "day_mo": "Mo",
    "day_tu": "Tu",
    "day_we": "We",
    "day_th": "Th",
    "day_fr": "Fr",
    "day_sa": "Sa",
    
    // Landing Page Navigation
    "nav_home": "Home",
    "nav_teachers": "Scholars",
    "nav_how": "How It Works",
    "nav_reviews": "Testimonials",
    "nav_dashboard": "Portal Dashboard",
    "nav_login": "Student Portal Login",
    
    // Landing Page Hero
    "hero_badge": "PREMIUM ISLAMIC SCHOLARSHIP",
    "hero_title": "Master the Holy Quran with <em>Vetted Scholars</em>",
    "hero_subtitle": "Connect with elite, globally certified Tajweed, Hifz, and Tafseer scholars in a highly responsive 2D virtual classroom environment.",
    "hero_cta_primary": "Find a Teacher",
    "hero_cta_secondary": "Watch Demo Class",
    "hero_stat_teachers": "Vetted Scholars",
    "hero_stat_students": "Active Students",
    "hero_stat_hours": "Hours Studied",
    "hero_stat_rating": "Average Rating",

    // Landing Page Marketplace Section
    "sec_marketplace_label": "ACADEMY DIRECTORY",
    "sec_marketplace_title": "Choose Your Scholar",
    "sec_marketplace_sub": "Every single teacher holds traditional Ijazahs and has undergone verified background and scholastic reviews.",
    "search_placeholder": "Search scholars by name, specialty, or expertise...",
    "filter_all": "All Specialties",
    "filter_tajweed": "Tajweed & Hifz",
    "filter_grammar": "Classical Grammar",
    "filter_tafseer": "Quranic Tafseer",
    "search_btn": "Search Directory",
    "vetted_scholar": "Vetted Scholar",
    "rating_label": "Marketplace rating:",
    "session_rate": "/ session",
    "book_slot_btn": "Book slot",
    "no_teachers_found": "No scholars matching your criteria were found.",
    "book_modal_title": "Book Your Session",
    "book_modal_sub": "Select your desired scheduling slot. Dynamic database state sync will populate this on your Student Dashboard instantly.",
    "book_modal_time_label": "Select Lesson Hour:",
    "book_modal_slot_label": "Select Date / Calendar Day:",
    "book_modal_success_title": "Session Booked successfully!",
    "book_modal_success_desc": "Your class schedule has been synchronized. The student portal has loaded this under your upcoming curriculum list.",
    "book_modal_confirm": "Confirm & Synchronize",
    "book_modal_close": "Close",

    // Landing Page How It Works Section
    "sec_how_label": "SEAMLESS LEARNING FLOW",
    "sec_how_title": "How Mahfouz Works",
    "sec_how_sub": "We combine traditional scholastic excellence with state of the art web technologies.",
    "step1_num": "01",
    "step1_title": "Browse Ijazah Scholars",
    "step1_desc": "Filter vetted scholars from various regions matching your timeline.",
    "step2_num": "02",
    "step2_title": "Book a Flexible Slot",
    "step2_desc": "Schedule sessions dynamically with automated calendar syncing.",
    "step3_num": "03",
    "step3_title": "Join Virtual Classroom",
    "step3_desc": "Experience a digital whiteboard canvas, webcams, and Quran viewers.",
    "step4_num": "04",
    "step4_title": "Gamified Memorization",
    "step4_desc": "Track progress on Surah checklists with milestone reward overlays.",

    // Landing Page Testimonials
    "sec_reviews_label": "STUDENT SUCCESS STORY",
    "sec_reviews_title": "Verified Reviews",
    "sec_reviews_sub": "Hear from students studying Quranic Tafseer and Arabic grammar globally.",
    "review1_text": "\"The classroom whiteboard canvas is absolutely phenomenal. I can draw Makharij charts with Sheikh Ahmad in real-time. My Tajweed has evolved immensely in three months!\"",
    "review1_author": "Yasmine Al-Rashid",
    "review1_loc": "London, UK",
    "review2_text": "\"Scheduling is incredibly seamless. The automatic LocalStorage fallback keeps my learning state perfectly synchronized across my devices. Highly professional!\"",
    "review2_author": "Tariq Mahmood",
    "review2_loc": "Toronto, Canada",
    "review3_text": "\"Finding scholars with verified background credentials was my top priority. Mahfouz Academy has truly premium, elite teachers. Deeply grateful!\"",
    "review3_author": "Sarah Siddique",
    "review3_loc": "Dubai, UAE",

    // Landing Page Footer
    "footer_cta_title": "Ready to Begin Your Quranic Journey?",
    "footer_cta_desc": "Sign up today to connect with certified scholars and access resources.",
    "footer_cta_btn": "Enter Student Dashboard",
    "footer_rights": "© 2026 Mahfouz Quran Academy. All rights reserved.",

    // Dashboard Shared
    "nav_dash_student": "Dashboard",
    "nav_dash_classes": "My Classes",
    "nav_dash_teachers": "Browse Teachers",
    "nav_dash_messages": "Messages",
    "nav_dash_progress": "Progress",
    "nav_dash_materials": "Materials",
    "nav_dash_billing": "Billing",
    "nav_dash_settings": "Settings",
    "nav_dash_signout": "Sign out",
    "role_student": "Student",
    "role_scholar": "Scholar",
    "role_admin": "Administrator",
    "sidebar_main_label": "MAIN",
    "sidebar_learning_label": "LEARNING",
    "sidebar_account_label": "ACCOUNT",

    // Dashboard Home Tab
    "dash_welcome_greeting": "Assalamu alaykum,",
    "dash_welcome_sub": "You have dynamic lessons today. Keep up the great progress!",
    "dash_completed_classes": "Classes completed",
    "dash_completed_month": "+4 this month",
    "dash_learning_hours": "Learning hours",
    "dash_hours_week": "+3h this week",
    "dash_upcoming_classes": "Upcoming classes",
    "dash_hifz_streak": "Streak (days)",
    "dash_streak_personal": "Personal best!",
    "dash_upcoming_sec_title": "Upcoming classes",
    "dash_view_all": "View all",
    "dash_all_caught_up": "All caught up! No scheduled classes for today.",
    "dash_calendar_title": "May 2026",
    "dash_direct_messages_title": "Messages",
    "dash_cal_today": "Today",
    "dash_cal_scheduled": "Scheduled",

    // Dashboard Portal Switcher
    "portal_nav_student": "Yasmine Al-Rashid",
    "portal_nav_teacher": "Sheikh Ahmad Siddiqui",
    "portal_nav_admin": "Academy Admin",

    // Dashboard Marketplace / Browse Tab
    "marketplace_title": "Marketplace Certified Teachers",
    "billing_session_rate": "per session",
    "booking_success_alert": "Class booked successfully!",

    // Dashboard Messages Tab
    "chat_thread_unread": "Unread message",
    "chat_send_placeholder": "Type your message here...",
    "chat_send_btn": "Send",

    // Dashboard Progress Tab
    "progress_title": "Learning Progress Tracking",
    "progress_hifz_goal": "Juz 30 Memorization Progress",
    "progress_hifz_sub": "Click on a Surah below to mark it as memorized. Dynamic database sync will boost your daily streak count instantly!",
    "progress_surahs_memorized": "surahs memorized",

    // Dashboard Materials Tab
    "materials_title": "Class Workbooks & Materials",
    "materials_sub": "Access traditional textbook PDFs, recitation audio files, and worksheets shared by your scholars.",
    "materials_view_btn": "Open Viewer",

    // Dashboard Settings Tab
    "settings_title": "Account Portal Settings",
    "settings_profile_info": "Profile Information",
    "settings_full_name": "Full Name",
    "settings_email": "Email Address",
    "settings_save_btn": "Save Changes",

    // Dashboard Classroom (Live)
    "classroom_live_indicator": "LIVE CLASSROOM",
    "classroom_end_btn": "Leave Classroom",
    "classroom_whiteboard_btn": "Digital Whiteboard",
    "classroom_quran_btn": "Quran Viewer",
    "classroom_chat_title": "Session Chat Feed",
    "classroom_chat_placeholder": "Type message to teacher...",
    "classroom_wb_headline": "Interactive Whiteboard Canvas",
    "classroom_wb_clear": "Clear Board",
    "classroom_quran_headline": "Interactive Quran Sheets Viewer",
    "classroom_join_now": "Join",
    "classroom_details": "Details",
    "auth_modal_title": "Sign in to Mahfouz",
    "auth_tab_student": "Student",
    "auth_tab_teacher": "Teacher",
    "auth_tab_admin": "Admin",
    "auth_label_email": "Email Address",
    "auth_label_password": "Password",
    "auth_submit_btn": "Sign In securely",
    "auth_or_divider": "OR",
    "auth_google_btn": "Sign in with Google",

    // Teacher Cards Marketplace English
    "teacher_ahmad_name": "Sheikh Ahmad Siddiqui",
    "teacher_ahmad_specialty": "Tajweed & Hifz specialist",
    "teacher_badge_top_rated": "Top rated",
    "teacher_ahmad_reviews": "4.98 (312 reviews)",
    "teacher_ahmad_hours": "1,240 hrs",
    "teacher_ahmad_bio": "Al-Azhar graduate with 12 years of experience in Tajweed rules and memorization programs for all ages.",
    "tag_tajweed": "Tajweed",
    "tag_hifz": "Hifz",
    "tag_arabic": "Arabic",
    "tag_english": "English",
    "teacher_rate_ahmad": "$18",
    
    "teacher_fatima_name": "Ustadha Fatima Malik",
    "teacher_fatima_specialty": "Children's Quran & Tafseer",
    "teacher_badge_kids": "Kids specialist",
    "teacher_fatima_reviews": "4.95 (217 reviews)",
    "teacher_fatima_hours": "890 hrs",
    "teacher_fatima_bio": "Specialist in teaching young learners with gentle, engaging methods. Teaches in English, Urdu, and Arabic.",
    "tag_tafseer": "Tafseer",
    "tag_children": "Children",
    "tag_urdu": "Urdu",
    "teacher_rate_fatima": "$15",
    
    "teacher_yusuf_name": "Sheikh Yusuf Al-Ansari",
    "teacher_yusuf_specialty": "Classical Arabic & Quran",
    "teacher_badge_scholarly": "Scholarly",
    "teacher_yusuf_reviews": "5.0 (44 reviews)",
    "teacher_yusuf_hours": "120 hrs",
    "teacher_yusuf_bio": "PhD candidate in Quranic sciences, fluent in Classical Arabic, French, and English with a scholarly approach.",
    "tag_classical": "Classical Arabic",
    "tag_french": "French",
    "teacher_rate_yusuf": "$20"
  },
  ar: {
    // Shared / Common Elements
    "brand_name": "محفوظ",
    "portal_subtitle": "أكاديمية تدريس القرآن الكريم",
    "firebase_connected": "متصل بقاعدة البيانات",
    "firebase_sandbox": "يعمل بنظام المزامنة المحلي",
    "day_su": "أحد",
    "day_mo": "إثن",
    "day_tu": "ثلا",
    "day_we": "أرب",
    "day_th": "خمي",
    "day_fr": "جمعة",
    "day_sa": "سبت",
    
    // Landing Page Navigation
    "nav_home": "الرئيسية",
    "nav_teachers": "المعلمون",
    "nav_how": "آلية العمل",
    "nav_reviews": "التقييمات",
    "nav_dashboard": "لوحة التحكم",
    "nav_login": "دخول الطالب",
    
    // Landing Page Hero
    "hero_badge": "أكاديمية إسلامية رائدة وموثوقة",
    "hero_title": "أتقن تلاوة وحفظ القرآن مع <em>نخبة من المعلمين</em>",
    "hero_subtitle": "تواصل مع صفوة المعلمين المجازين عالمياً في التجويد، الحفظ، والتفسير عبر فصول افتراضية متطورة تدعم الرسم القرآني والسبورة الرقمية التفاعلية.",
    "hero_cta_primary": "ابحث عن معلم",
    "hero_cta_secondary": "شاهد حصة تجريبية",
    "hero_stat_teachers": "معلمين معتمدين",
    "hero_stat_students": "طلاب نشطين",
    "hero_stat_hours": "ساعات دراسية",
    "hero_stat_rating": "متوسط التقييم",

    // Landing Page Marketplace Section
    "sec_marketplace_label": "دليل الأكاديمية",
    "sec_marketplace_title": "اختر معلمك الخاص",
    "sec_marketplace_sub": "كل معلمينا يحملون إجازات تقليدية متصلة السند، وخضعوا لمراجعة خلفية واختبارات فقهية دقيقة.",
    "search_placeholder": "ابحث عن المعلمين بالاسم، التخصص، أو الكفاءة الفقهية...",
    "filter_all": "كل التخصصات",
    "filter_tajweed": "التجويد والحفظ",
    "filter_grammar": "النحو العربي",
    "filter_tafseer": "التفسير القرآني",
    "search_btn": "بحث في الدليل",
    "vetted_scholar": "معلم مجاز وموثق",
    "rating_label": "تقييم المنصة:",
    "session_rate": "/ للحصة",
    "book_slot_btn": "حجز موعد",
    "no_teachers_found": "لم يتم العثور على معلمين يطابقون خيارات البحث الحالية.",
    "book_modal_title": "احجز موعد درسك",
    "book_modal_sub": "اختر الوقت المناسب لك. ستقوم قاعدة البيانات بمزامنة هذه الحصة تلقائياً وعرضها في لوحة تحكم الطالب فوراً.",
    "book_modal_time_label": "اختر ساعة الدرس:",
    "book_modal_slot_label": "اختر اليوم من التقويم:",
    "book_modal_success_title": "تم حجز الدرس بنجاح!",
    "book_modal_success_desc": "تمت جدولة موعد الدرس ومزامنته بالكامل. ستجده متاحاً في لوحة التحكم في قائمة الحصص القادمة.",
    "book_modal_confirm": "تأكيد ومزامنة الحجز",
    "book_modal_close": "إغلاق",

    // Landing Page How It Works Section
    "sec_how_label": "خطوات دراسية مرنة",
    "sec_how_title": "كيف تعمل منصة محفوظ؟",
    "sec_how_sub": "ندمج بين الأصالة في نقل علم القراءات والتكنولوجيا المتطورة لتسهيل التعليم عن بعد.",
    "step1_num": "٠١",
    "step1_title": "تصفح الشيوخ المجازين",
    "step1_desc": "ابحث عن شيوخ ومعلمات يحملون إجازات متصلة السند ومناسبين لأوقاتك.",
    "step2_num": "٠٢",
    "step2_title": "احجز حصتك بمرونة",
    "step2_desc": "قم بجدولة المواعيد والتفاعل مع تقويم ذكي ومحدث على مدار الساعة.",
    "step3_num": "٠٣",
    "step3_title": "ادخل الفصل الافتراضي",
    "step3_desc": "تواصل بالصوت والصورة، واستفد من سبورة ذكية وعارض للمصحف الشريف.",
    "step4_num": "٠٤",
    "step4_title": "حفّز تقدمك وحفظك",
    "step4_desc": "سجّل السور المحفوظة في لوحة تقدم تفاعلية مع نظام حوافز مستمر.",

    // Landing Page Testimonials
    "sec_reviews_label": "قصص نجاح طلابنا",
    "sec_reviews_title": "تقييمات موثقة من الطلاب",
    "sec_reviews_sub": "استمع إلى تجارب طلابنا الملهمة في دراسة التفسير وعلم القراءات حول العالم.",
    "review1_text": "\"السبورة الرقمية التفاعلية خيالية بكل المقاييس! أستطيع رسم مخارج الحروف مع الشيخ أحمد في الوقت الفعلي. لقد تطور تجويدي بشكل هائل خلال ثلاثة أشهر!\"",
    "review1_author": "ياسمين الرشيد",
    "review1_loc": "لندن، بريطانيا",
    "review2_text": "\"جدولة الحصص مرنة للغاية. بفضل ميزة المزامنة المحلية، يظل تقدمي محفوظاً بشكل آمن وتلقائي عبر جميع الأجهزة دون أي انقطاع. منصة احترافية جداً!\"",
    "review2_author": "طارق محمود",
    "review2_loc": "تورونتو، كندا",
    "review3_text": "\"العثور على معلمين ببيانات وخلفيات دراسية موثقة كان أولويتي القصوى. منصة محفوظ تقدم معلمين من النخبة الفقهية بحق. ممتنة جداً لكم!\"",
    "review3_author": "سارة صديق",
    "review3_loc": "دبي، الإمارات",

    // Landing Page Footer
    "footer_cta_title": "هل أنت مستعد لبدء رحلتك القرآنية المباركة؟",
    "footer_cta_desc": "سجل اليوم للتواصل مع نخبة الشيوخ والوصول إلى كافة المصادر الدراسية الموثوقة.",
    "footer_cta_btn": "الدخول إلى لوحة التحكم",
    "footer_rights": "© ٢٠٢٦ أكاديمية محفوظ لتعليم القرآن الكريم. جميع الحقوق محفوظة.",

    // Dashboard Shared
    "nav_dash_student": "لوحة التحكم",
    "nav_dash_classes": "حصصي المجدولة",
    "nav_dash_teachers": "دليل الشيوخ",
    "nav_dash_messages": "المراسلات",
    "nav_dash_progress": "حالة الحفظ",
    "nav_dash_materials": "المصادر الدراسية",
    "nav_dash_billing": "الفواتير والدفع",
    "nav_dash_settings": "إعدادات الحساب",
    "nav_dash_signout": "خروج",
    "role_student": "طالب",
    "role_scholar": "شيخ مجاز",
    "role_admin": "مدير الأكاديمية",
    "sidebar_main_label": "الرئيسية",
    "sidebar_learning_label": "التعليم والتقدم",
    "sidebar_account_label": "الحساب والدعم",

    // Dashboard Home Tab
    "dash_welcome_greeting": "السلام عليكم،",
    "dash_welcome_sub": "لديك حصص تفاعلية اليوم. استمر في هذا التقدم والجهد المبارك!",
    "dash_completed_classes": "حصص مكتملة",
    "dash_completed_month": "+٤ هذا الشهر",
    "dash_learning_hours": "ساعات الدراسة",
    "dash_hours_week": "+٣س هذا الأسبوع",
    "dash_upcoming_classes": "حصص قادمة",
    "dash_hifz_streak": "عداد الحفظ (أيام)",
    "dash_streak_personal": "أفضل معدل يومي!",
    "dash_upcoming_sec_title": "الحصص القادمة والمجدولة اليوم",
    "dash_view_all": "عرض الكل",
    "dash_all_caught_up": "رائع! لقد أكملت كل دروسك المجدولة لليوم.",
    "dash_calendar_title": "مايو ٢٠٢٦",
    "dash_direct_messages_title": "المراسلات الأخيرة",
    "dash_cal_today": "اليوم",
    "dash_cal_scheduled": "مجدول",

    // Dashboard Portal Switcher
    "portal_nav_student": "ياسمين الرشيد",
    "portal_nav_teacher": "الشيخ أحمد صديقي",
    "portal_nav_admin": "مشرف الأكاديمية",

    // Dashboard Marketplace / Browse Tab
    "marketplace_title": "المعلمون المجازون المعتمدون بالمنصة",
    "billing_session_rate": "لكل حصة",
    "booking_success_alert": "تم حجز موعد الحصة بنجاح!",

    // Dashboard Messages Tab
    "chat_thread_unread": "رسالة غير مقروءة",
    "chat_send_placeholder": "اكتب رسالتك للشيخ هنا...",
    "chat_send_btn": "إرسال",

    // Dashboard Progress Tab
    "progress_title": "متابعة حالة حفظ القرآن الكريم",
    "progress_hifz_goal": "نسبة إنجاز حفظ جزء عم (الجزء الثلاثون)",
    "progress_hifz_sub": "انقر على السورة التي أنجزت حفظها بالكامل لوسمها. ستعمل قاعدة البيانات على تعزيز وتحديث عداد الحفظ الخاص بك فوراً!",
    "progress_surahs_memorized": "سور تم حفظها",

    // Dashboard Materials Tab
    "materials_title": "كتب التجويد والمصادر المرفقة",
    "materials_sub": "تصفح كتب التجويد المبسط، ملفات التلاوة الصوتية المرفقة، وملخصات الحصص المشتركة من الشيوخ.",
    "materials_view_btn": "فتح العارض التفاعلي",

    // Dashboard Settings Tab
    "settings_title": "إعدادات حسابك الشخصي",
    "settings_profile_info": "المعلومات الشخصية",
    "settings_full_name": "الاسم الكامل",
    "settings_email": "البريد الإلكتروني",
    "settings_save_btn": "حفظ التعديلات",

    // Dashboard Classroom (Live)
    "classroom_live_indicator": "فصل دراسي مباشر الآن",
    "classroom_end_btn": "إنهاء ومغادرة الفصل",
    "classroom_whiteboard_btn": "السبورة الرقمية تفاعلية",
    "classroom_quran_btn": "لوحة عرض المصحف الشريف",
    "classroom_chat_title": "محادثة الفصل الفورية",
    "classroom_chat_placeholder": "اكتب رسالة للشيخ بالفصل...",
    "classroom_wb_headline": "سبورة تعليمية وخطوط تفاعلية",
    "classroom_wb_clear": "مسح السبورة بالكامل",
    "classroom_quran_headline": "صفحات المصحف الشريف للتلاوة والتجويد",
    "classroom_join_now": "دخول",
    "classroom_details": "تفاصيل",
    "auth_modal_title": "تسجيل الدخول إلى محفوظ",
    "auth_tab_student": "طالب",
    "auth_tab_teacher": "معلم",
    "auth_tab_admin": "مدير الأكاديمية",
    "auth_label_email": "البريد الإلكتروني",
    "auth_label_password": "كلمة المرور",
    "auth_submit_btn": "دخول آمن",
    "auth_or_divider": "أو",
    "auth_google_btn": "الدخول عن طريق Google",

    // Teacher Cards Marketplace Arabic
    "teacher_ahmad_name": "الشيخ أحمد صديقي",
    "teacher_ahmad_specialty": "أخصائي أحكام التجويد وتحفيظ القرآن",
    "teacher_badge_top_rated": "الأعلى تقييماً",
    "teacher_ahmad_reviews": "٤.٩٨ (٣١٢ تقييم)",
    "teacher_ahmad_hours": "١,٢٤٠ ساعة",
    "teacher_ahmad_bio": "خريج جامعة الأزهر الشريف ولديه ١٢ عاماً من الخبرة في تعليم أحكام التجويد وبرامج الحفظ لكافة الأعمار.",
    "tag_tajweed": "تجويد",
    "tag_hifz": "حفظ",
    "tag_arabic": "العربية",
    "tag_english": "الإنجليزية",
    "teacher_rate_ahmad": "$18",
    
    "teacher_fatima_name": "الأستاذة فاطمة مالك",
    "teacher_fatima_specialty": "تحفيظ وتفسير القرآن للأطفال",
    "teacher_badge_kids": "أخصائية أطفال",
    "teacher_fatima_reviews": "٤.٩٥ (٢١٧ تقييم)",
    "teacher_fatima_hours": "٨٩٠ ساعة",
    "teacher_fatima_bio": "متخصصة في تعليم البراعم والناشئة بطرق سهلة وتفاعلية لطيفة. تقدم الدروس باللغات الإنجليزية والأردية والعربية.",
    "tag_tafseer": "تفسير",
    "tag_children": "أطفال",
    "tag_urdu": "الأردية",
    "teacher_rate_fatima": "$15",
    
    "teacher_yusuf_name": "الشيخ يوسف الأنصاري",
    "teacher_yusuf_specialty": "اللغة العربية الفصحى والقرآن",
    "teacher_badge_scholarly": "نخبة العلماء",
    "teacher_yusuf_reviews": "٥.٠ (٤٤ تقييم)",
    "teacher_yusuf_hours": "١٢٠ ساعة",
    "teacher_yusuf_bio": "باحث دكتوراه في علوم القرآن، يتقن العربية الفصحى والفرنسية والإنجليزية بأسلوب تعليمي أكاديمي رصين.",
    "tag_classical": "العربية الفصحى",
    "tag_french": "الفرنسية",
    "teacher_rate_yusuf": "$20"
  }
};

export const DATABASE_LOOKUPS = {
  ar: {
    // Teachers Name & Specs
    "Sheikh Ahmad Siddiqui": "الشيخ أحمد صديقي",
    "Ustadha Fatima Mansoor": "الأستاذة فاطمة منصور",
    "Ustadha Fatima Malik": "الأستاذة فاطمة مالك",
    "Sheikh Yusuf Al-Alawi": "الشيخ يوسف العلوي",
    "Sheikh Yusuf Al-Ansari": "الشيخ يوسف الأنصاري",
    "Tajweed & Hifz specialist": "أخصائي أحكام التجويد وتحفيظ القرآن",
    "Arabic Grammar expert": "خبير النحو والصرف والقواعد النحوية",
    "Quranic Tafseer scholar": "متخصص في علوم وتفسير القرآن الكريم",
    "Children's Quran & Tafseer": "تحفيظ وتفسير القرآن للأطفال",
    "Classical Arabic & Quran": "اللغة العربية الفصحى والقرآن",
    
    // Portal Names & Roles
    "Yasmine Al-Rashid": "ياسمين الرشيد",
    "Academy Admin": "مشرف الأكاديمية",
    "Student": "طالب",
    "Scholar": "شيخ مجاز",
    "Administrator": "مدير الأكاديمية",
    "YA": "ير",
    "AS": "أص",
    "AD": "مد",

    // Page Titles
    "My Dashboard": "لوحة التحكم",
    "My Classes Scheduler": "جدولة حصصي",
    "Marketplace Certified Teachers": "دليل الشيوخ",
    "Direct Message Inbox": "صندوق المراسلات",
    "Learning Progress Tracking": "متابعة حالة الحفظ",
    "Class Workbooks & Materials": "المصادر والمذكرات الدراسية",
    "Invoices & Billing": "الفواتير والدفع",
    "Account Portal Settings": "إعدادات الحساب",
    "Teacher Dashboard Control": "لوحة تحكم الشيخ",
    "Availability Schedule Calendar": "جدولة الأوقات المتاحة",
    "Academy Platform Analytics": "إحصائيات وتحليلات الأكاديمية",
    "Marketplace Users Moderation": "إدارة مستخدمي المنصة",
    "Scholastic Review Feed Moderation": "إدارة تقييمات الشيوخ",
    
    // Classes Titles
    "Tajweed – Makharij Al-Huruf": "التجويد – مخارج الحروف وصفاتها",
    "Classical Arabic Grammar": "النحو العربي – شرح متن الآجرومية",
    "Tafseer of Juz Amma": "تفسير جزء عم والفوائد السلوكية منها",
    "Quran Study Session": "حصة تفاعلية لتصحيح التلاوة وتدارس القرآن",
    "Tafseer Workbook Reading": "قراءة وتدبر ملخص كتيب علوم التفسير",
    
    // Status text & relative times
    "In 2 hrs": "خلال ساعتين",
    "Today": "اليوم",
    "May 22": "٢٢ مايو",
    "May 23": "٢٣ مايو",
    "May 24": "٢٤ مايو",
    "May 27": "٢٧ مايو",
    "Online": "متصل الآن",
    "Offline": "غير متصل",
    "student": "طالب",
    "teacher": "شيخ",
    "scheduled": "مجدول",
    "completed": "مكتمل",
    
    // Last Messages Preview fallback
    "Please review the Makhraj chart before our session today…": "أرجو مراجعة جدول مخارج الصفات ومخارج اللسان قبل حصتنا اليوم...",
    "Masha'Allah, great progress on Quran studies!": "ما شاء الله، إنجاز رائع ومبارك في حفظ وتلاوة القرآن!"
  },
  en: {}
};

export class i18nEngine {
  constructor() {
    this.currentLanguage = localStorage.getItem('mahfouz_lang') || 'en';
  }

  init() {
    this.applyLanguage(this.currentLanguage);
    this.injectSwitcherWidget();
  }

  applyLanguage(lang) {
    this.currentLanguage = lang;
    localStorage.setItem('mahfouz_lang', lang);

    // Apply RTL / LTR document tags
    const htmlEl = document.documentElement;
    const bodyEl = document.body;

    if (lang === 'ar') {
      htmlEl.setAttribute('dir', 'rtl');
      htmlEl.setAttribute('lang', 'ar');
      if (bodyEl) bodyEl.classList.add('rtl');
    } else {
      htmlEl.setAttribute('dir', 'ltr');
      htmlEl.setAttribute('lang', 'en');
      if (bodyEl) bodyEl.classList.remove('rtl');
    }

    // Swapping all text nodes tagged with data-i18n
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const text = DICTIONARY[lang][key];
      if (text !== undefined) {
        // Preserving inner icons if they exist
        const icon = el.querySelector('i');
        if (icon) {
          el.innerHTML = '';
          el.appendChild(icon);
          el.appendChild(document.createTextNode(' ' + text));
        } else {
          el.innerHTML = text;
        }
      }
    });

    // Swapping input placeholders tagged with data-i18n-placeholder
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      const placeholder = DICTIONARY[lang][key];
      if (placeholder !== undefined) {
        el.setAttribute('placeholder', placeholder);
      }
    });

    // Dispatch global event so dynamic js scripts know they need to refresh their UI
    window.dispatchEvent(new CustomEvent('mahfouzLangChanged', {
      detail: { language: lang }
    }));
  }

  translateDbText(text) {
    if (this.currentLanguage === 'ar') {
      const match = DATABASE_LOOKUPS.ar[text];
      if (match !== undefined) return match;
    }
    const dictMatch = DICTIONARY[this.currentLanguage] ? DICTIONARY[this.currentLanguage][text] : undefined;
    if (dictMatch !== undefined) return dictMatch;
    
    return text;
  }

  injectSwitcherWidget() {
    if (document.getElementById('mahfouz-lang-switcher-container')) return;

    const switcher = document.createElement('div');
    switcher.id = 'mahfouz-lang-switcher-container';
    switcher.className = 'lang-switcher-widget';
    
    switcher.innerHTML = `
      <button class="lang-switcher-btn ${this.currentLanguage === 'en' ? 'active' : ''}" onclick="window.mahfouzI18n.applyLanguage('en')">
        <i class="ti ti-globe"></i> EN
      </button>
      <button class="lang-switcher-btn ${this.currentLanguage === 'ar' ? 'active' : ''}" onclick="window.mahfouzI18n.applyLanguage('ar')">
        <i class="ti ti-globe"></i> العربية
      </button>
    `;

    document.body.appendChild(switcher);

    window.addEventListener('mahfouzLangChanged', (e) => {
      const lang = e.detail.language;
      const btns = switcher.querySelectorAll('.lang-switcher-btn');
      btns.forEach(btn => btn.classList.remove('active'));
      if (lang === 'en') {
        btns[0].classList.add('active');
      } else {
        btns[1].classList.add('active');
      }
    });
  }
}

const engineInstance = new i18nEngine();
engineInstance.init();
window.mahfouzI18n = engineInstance;
window.mahfouzTranslate = (text) => engineInstance.translateDbText(text);
