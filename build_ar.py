# Builds ar.html (Arabic, right to left) from index.html.
# Edit the English page, then run:  python -X utf8 build_ar.py
import io, re

AR = {
 'Jazan → Moon': 'جازان ← القمر',
 'Ahmed Alizzi': 'أحمد العزي',
 'Work': 'المشاريع', 'Journey': 'المسيرة', 'Skills': 'المهارات', 'Awards': 'الجوائز',
 "Let's talk": 'تواصل معي',
 'Open to junior and graduate roles': 'متاح لوظائف المبتدئين وبرامج الخريجين',
 '16.9°N · Jazan, Saudi Arabia': '16.9° شمالاً · جازان، السعودية',
 'Web and AI': 'مطوّر ويب',
 'developer, from': 'وذكاء اصطناعي، من',
 'Jazan': 'جازان', 'to the': 'إلى', 'Moon': 'القمر',
 "I'm Ahmed Alizzi, a Computer Science (AI) student graduating in January 2027. My team took": 'أنا أحمد العزي، طالب علوم حاسب (مسار الذكاء الاصطناعي) وتخرجي في يناير 2027. حقق فريقي',
 '1st place of 45': 'المركز الأول من 45 فريقاً',
 'at NASA Space Apps 2026 Jazan.': 'في هاكاثون ناسا لتطبيقات الفضاء 2026 بجازان.',
 'I build': 'أبني', 'web apps': 'تطبيقات ويب', 'AI tools': 'أدوات ذكاء اصطناعي', 'dashboards': 'لوحات بيانات', 'teams': 'فرق عمل',
 'See the work': 'شاهد الأعمال', 'Download CV': 'حمّل السيرة الذاتية', 'scroll': 'مرّر',
 'Leadership': 'القيادة', 'Time management': 'إدارة الوقت', 'Patience under pressure': 'الصبر تحت الضغط',
 'Teamwork': 'العمل الجماعي', 'Problem solving': 'حل المشكلات', 'Arabic · English': 'العربية · الإنجليزية',
 '01 — Selected work': '01 — أعمال مختارة',
 'Projects you can open today': 'مشاريع تقدر تفتحها اليوم',
 'Where to land on the Moon': 'وين نهبط على القمر؟',
 "Team AFUQ's project for NASA Space Apps 2026: it compares nine landing sites near the lunar south pole using NASA's LOLA elevation map and JPL Horizons sun and Earth positions. 1st place of 45 teams in Jazan, and a Global Nominee.":
   'مشروع فريق أُفُق في هاكاثون ناسا لتطبيقات الفضاء 2026: يقارن تسعة مواقع هبوط قرب القطب الجنوبي للقمر باستخدام خريطة ارتفاعات LOLA من ناسا ومواقع الشمس والأرض من JPL Horizons. المركز الأول من 45 فريقاً في جازان، وترشّح للمرحلة العالمية.',
 'Team of six': 'فريق من ستة', 'Built together with': 'بنيناه مع',
 'Open LunaNav': 'افتح LunaNav',
 'Mawaqifi': 'مواقفي',
 'Disabled parking permits · graduation project': 'تصاريح مواقف ذوي الإعاقة · مشروع التخرج',
 'Our Jazan University graduation project, built as a team of six: QR parking permits for people with disabilities, with a mobile and web app, an admin dashboard and an ESP32-CAM barrier, covered by 146 automated tests.':
   'مشروع تخرجنا في جامعة جازان، فريق من ستة: تصاريح مواقف لذوي الإعاقة عبر رمز QR، بتطبيق جوال وويب ولوحة تحكم للمشرف وبوابة بكاميرا ESP32-CAM، ويغطيه 146 اختباراً آلياً.',
 'Web + mobile': 'ويب + جوال', 'Admin dashboard': 'لوحة تحكم', '146 tests': '146 اختباراً',
 'Open the system': 'افتح النظام',
 'Al-Rasid': 'الراصد', 'Report an environmental problem': 'بلّغ عن مشكلة بيئية',
 'A prototype I built for Ghaith Volunteer Team: a citizen photographs a problem, and it is sorted and sent to the right authority.':
   'نموذج أولي بنيته لفريق غيث التطوعي: المواطن يصوّر المشكلة، وتُصنَّف وتُرسل للجهة المختصة.',
 'Prototype': 'نموذج أولي', 'Live reports': 'بلاغات مباشرة', 'Ghaith': 'غيث', 'Open Al-Rasid': 'افتح الراصد',
 'Bahar': 'بحّار', 'A fish market from Jazan': 'سوق سمك من جازان',
 'A front-end concept that connects fishermen with buyers: the catch, the seller and the delivery on one screen.':
   'فكرة واجهة تربط الصيادين بالمشترين: الصيد والبائع والتوصيل في شاشة واحدة.',
 'Front end': 'واجهة أمامية', 'Concept': 'فكرة', 'Open Bahar': 'افتح بحّار',
 'Bawsala': 'بوصلة', 'Find your major, Qatra team': 'اكتشف تخصصك · فريق قطرة',
 'An initiative I led with Qatra team in Bedar Incubator. The site helps high school students find their interests (Holland test), explore majors at Jazan University and Saudi universities, compare two majors and estimate their admission score.':
   'مبادرة قُدتها مع فريق قطرة في حاضنة بدار. الموقع يساعد طلاب الثانوية يكتشفون ميولهم (نموذج هولاند)، ويستكشفون تخصصات جامعة جازان والجامعات السعودية، ويقارنون بين تخصصين، ويحسبون موزونتهم التقديرية.',
 'Team of three': 'فريق من ثلاثة', 'Arabic': 'العربية', 'Holland test': 'اختبار هولاند', '72 at the workshop': '72 في الورشة',
 'Open Bawsala': 'افتح بوصلة',
 'teams in Jazan at NASA Space Apps 2026. LunaNav came 1st.': 'فريقاً في جازان بهاكاثون ناسا 2026، وLunaNav الأول.',
 'automated tests in the smart parking project.': 'اختباراً آلياً في مشروع المواقف الذكية.',
 'high school students at the Bawsala workshop I led.': 'طالباً وطالبة ثانوي في ورشة بوصلة اللي قدتها.',
 'of 82 survey answers gave the workshop 4 or 5 out of 5.': 'من 82 إجابة قيّمت الورشة 4 أو 5 من 5.',
 'What I do': 'وش أسوي', 'Things I can build with you': 'أشياء أقدر أبنيها معك',
 'Web apps': 'تطبيقات الويب', 'Front end and back end, from the first screen to the live link.': 'واجهة أمامية وخلفية، من أول شاشة إلى الرابط المباشر.',
 'AI and data tools': 'الذكاء الاصطناعي والبيانات', 'Models, NASA-style data work, dashboards that answer one question.': 'نماذج، وتحليل بيانات مثل شغلنا مع ناسا، ولوحات تجاوب عن سؤال واحد.',
 'Mobile and IoT': 'الجوال وإنترنت الأشياء', 'Flutter and Android apps, and an ESP32-CAM that opens a barrier.': 'تطبيقات Flutter وأندرويد، وكاميرا ESP32-CAM تفتح البوابة.',
 'Teams and events': 'الفرق والفعاليات', 'Leading an initiative, organising a forum of 500, keeping crowds calm.': 'قيادة مبادرة، وتنظيم ملتقى حضره 500، وإدارة الحشود بهدوء.',
 '02 — More builds': '02 — أعمال أخرى', 'From Android to hackathons': 'من أندرويد إلى الهاكاثونات',
 'Many of these were built with a team, and the team is named on each one.': 'كثير منها شغل فريق، ومكتوب على كل مشروع.',
 '2025 · PHP, Laravel, MySQL': '2025 · PHP و Laravel و MySQL',
 'A student opportunities platform: front end, back end, database and an admin dashboard.': 'منصة فرص للطلاب: واجهة أمامية وخلفية وقاعدة بيانات ولوحة تحكم.',
 '3rd': 'الثالث', '2025 · Team · Bedar hackathon': '2025 · فريق · هاكاثون بدار',
 "Our team placed 3rd and reached the innovation camp, top 10 of 250+ students. I built the main screen of a medical imaging system, with live charts of the patient's data.":
   'فريقنا حقق المركز الثالث وتأهل لمخيم الابتكار ضمن أفضل 10 من أكثر من 250 طالباً. بنيت الشاشة الرئيسية لنظام تصوير طبي برسوم مباشرة لبيانات المريض.',
 'Fintech': 'تقنية مالية', 'Credit scoring': 'التقييم الائتماني', '2025 · Team · Hackathon': '2025 · فريق · هاكاثون',
 'An interface that shows and compares alternative credit scores, on phone and desktop.': 'واجهة تعرض وتقارن درجات ائتمانية بديلة، على الجوال والكمبيوتر.',
 'Ghayah': 'غاية', '2025 · JavaScript, Bootstrap': '2025 · JavaScript و Bootstrap',
 'A marketplace where students buy, sell and swap books and services.': 'سوق يبيع ويشتري ويبادل فيه الطلاب الكتب والخدمات.',
 '2024 · Java, Android, Room': '2024 · Java و Android و Room',
 'An offline Android task manager with a local database and its own stats screen.': 'تطبيق مهام أندرويد يشتغل بدون إنترنت، بقاعدة بيانات محلية وشاشة إحصائيات.',
 'Student registration': 'نظام تسجيل الطلاب', '2026 · Course team · PHP, MySQL': '2026 · فريق المادة · PHP و MySQL',
 'A BWP501 course project built with three classmates. Login with hashed passwords, sessions, student records with search, sort, pagination, photo upload and AJAX checks.':
   'مشروع مادة BWP501 مع ثلاثة من زملائي: تسجيل دخول بكلمات مرور مشفّرة، وجلسات، وسجلات طلاب فيها بحث وترتيب وتقسيم صفحات ورفع صور وتحقق AJAX.',
 'Code ↗': 'الكود ↖',
 '03 — Journey': '03 — المسيرة', 'Work, leadership and study': 'العمل والقيادة والدراسة',
 'Right now': 'الآن',
 'Final semester, the smart parking graduation project and the servers at Ghaith.': 'الترم الأخير، ومشروع التخرج، وخوادم غيث.',
 'Looking for': 'أبحث عن',
 'A junior developer, AI or data role, or a graduate program: remote, or on site in Jeddah, Makkah or the Jazan region.': 'وظيفة مطوّر مبتدئ أو ذكاء اصطناعي أو بيانات، أو برنامج خريجين: عن بعد، أو حضوري في جدة أو مكة أو منطقة جازان.',
 'Not yet': 'ما عندي للحين',
 'A full-time job, and the degree certificate (due January 2027). I can start part-time or remote now.': 'وظيفة بدوام كامل، ووثيقة التخرج (يناير 2027). أقدر أبدأ الآن بدوام جزئي أو عن بعد.',
 'Dec 2025 — now': 'ديسمبر 2025 — الآن', 'Nov 2025': 'نوفمبر 2025',
 'Technical administrator and web developer': 'مسؤول تقني ومطوّر ويب',
 "Ghaith Youth Association. Runs the website, fixes server problems, plans the tech team's work.": 'جمعية غيث الشبابية. أدير الموقع، وأحل مشاكل الخادم، وأخطط لشغل الفريق التقني.',
 'SEO trainee': 'متدرب في تحسين محركات البحث',
 'Bedar Association. Search ranking, page speed and traffic analysis for the Bedar platform.': 'جمعية بدار. ترتيب البحث وسرعة الصفحات وتحليل الزيارات لمنصة بدار.',
 'Initiative leader, Bawsala': 'قائد مبادرة بوصلة',
 'Qatra team in Bedar Incubator, with Idris Mohamed and Abdulaziz Musalli. A survey of 170+ high school students, then a free workshop for 72.': 'فريق قطرة في حاضنة بدار، مع إدريس محمد وعبدالعزيز مصللي. استبيان لأكثر من 170 طالب ثانوي، ثم ورشة مجانية حضرها 72.',
 'Oct 2026': 'أكتوبر 2026', 'Organising team, First Coding Forum in Jazan': 'فريق تنظيم ملتقى البرمجة الأول في جازان',
 'Ghaith Volunteer Team, tech section, 500+ attendees. Quality committee, the student projects show and the hackathon hall.': 'فريق غيث التطوعي، القسم التقني، وأكثر من 500 حاضر. لجنة الجودة، ومعرض مشاريع الطلاب، وقاعة الهاكاثون.',
 'Nov 2026': 'نوفمبر 2026', '1st place, NASA Space Apps Jazan': 'المركز الأول، هاكاثون ناسا بجازان',
 'Team AFUQ with Areej Ali, Ziyad Jammah, Thuraya Algashish, Jana Abuaqeel and Farah Tumayhi. LunaNav: 1st of 45 teams and a Global Nominee.': 'فريق أُفُق مع Areej Ali و Ziyad Jammah و Thuraya Algashish و Jana Abuaqeel و Farah Tumayhi. مشروع LunaNav: الأول من 45 فريقاً ومرشّح عالمي.',
 'Events and volunteering': 'الفعاليات والتطوع',
 "World Cup 2034 celebration on Jazan Corniche, Jazan Book Fair staff, Hajj farewell with Ghaith, Jazan University's 20th graduation ceremony (72 volunteer hours, certified by the National Center for Non-Profit Sector).":
   'احتفال كأس العالم 2034 على كورنيش جازان، وفريق معرض جازان للكتاب، وتوديع الحجاج مع غيث، وحفل تخرج الدفعة العشرين بجامعة جازان (72 ساعة تطوعية موثّقة من المركز الوطني لتنمية القطاع غير الربحي).',
 'Jan 2027': 'يناير 2027', 'BSc Computer Science, AI track': 'بكالوريوس علوم الحاسب، مسار الذكاء الاصطناعي',
 'Jazan University, final semester.': 'جامعة جازان، الترم الأخير.',
 '04 — How I work': '04 — كيف أشتغل', 'Skills that shipped real things': 'مهارات طلّعت شغل حقيقي',
 "Led Bawsala's team of three: every step reviewed before it went out, every decision owned.": 'قدت فريق بوصلة من ثلاثة: كل خطوة تنراجع قبل ما تطلع، وكل قرار أتحمّله.',
 'Shipped LunaNav inside the 48-hour challenge, while holding two roles in the final semester.': 'سلّمنا LunaNav خلال تحدي الـ48 ساعة، وأنا ماسك دورين في الترم الأخير.',
 '72 hours at the graduation ceremony, long shifts with crowds at the Book Fair and the Hajj farewell.': '72 ساعة في حفل التخرج، ونوبات طويلة مع الحشود في معرض الكتاب وتوديع الحجاج.',
 'Teams of six for LunaNav and the graduation project; planning the tech work at Ghaith.': 'فرق من ستة في LunaNav ومشروع التخرج، وتخطيط الشغل التقني في غيث.',
 'Tracking down back-end and server faults at Ghaith until the site stayed up.': 'تتبّع أعطال الخلفية والخادم في غيث لين ثبت الموقع.',
 'Languages': 'اللغات', ', native (Jazan dialect).': '، اللغة الأم (لهجة جازانية).',
 'English': 'الإنجليزية', ', fluent in speaking and reading.': '، بطلاقة في المحادثة والقراءة.',
 '05 — Awards and certificates': '05 — الجوائز والشهادات',
 'Two hackathon placings,': 'مركزين في الهاكاثونات،', 'and every course since.': 'وكل دورة بعدها.',
 'Keep scrolling →': '← كمّل التمرير',
 '1st of 45': 'الأول من 45', 'NASA Space Apps Challenge, Jazan · Global Nominee': 'هاكاثون ناسا لتطبيقات الفضاء، جازان · مرشّح عالمي',
 '3rd place': 'المركز الثالث', 'ProScan team · Bedar hackathon, then the innovation camp (top 10 of 250+)': 'فريق ProScan · هاكاثون بدار، ثم مخيم الابتكار (أفضل 10 من 250+)',
 'Thanks award': 'شهادة شكر', 'Organising team · First Coding Forum, Jazan': 'فريق التنظيم · ملتقى البرمجة الأول، جازان',
 'Jul 2025': 'يوليو 2025', '72 volunteer hours': '72 ساعة تطوعية', 'Graduation ceremony · National Center for Non-Profit Sector': 'حفل التخرج · المركز الوطني لتنمية القطاع غير الربحي',
 'Aug 2026': 'أغسطس 2026', 'Data analysis · TS Academy, Jazan': 'تحليل البيانات · أكاديمية TS، جازان',
 'May 2026': 'مايو 2026', 'Pre-Agentic AI': 'معسكر الذكاء الاصطناعي التوكيلي', 'Bootcamp · PREHACK with IBM SkillsBuild': 'معسكر · PREHACK مع IBM SkillsBuild',
 'Sep 2025': 'سبتمبر 2025', 'AI × 2': 'ذكاء اصطناعي × 2', 'Fundamentals, and concepts and applications · SDAIA': 'الأساسيات، والمفاهيم والتطبيقات · سدايا',
 'Apr 2025': 'أبريل 2025', 'Digital Innovation': 'الابتكار الرقمي', 'Hackathon · Deanship of HR and Technology': 'هاكاثون · عمادة الموارد البشرية والتقنية',
 'Jan 2025': 'يناير 2025', 'Capture The Flag': 'التقاط العلم (CTF)', 'Bootcamp · Cybersecurity Club, KFU': 'معسكر · نادي الأمن السيبراني، جامعة الملك فيصل',
 'Financial markets': 'الأسواق المالية', 'Regulation course · Jazan University': 'دورة التنظيم القانوني · جامعة جازان',
 'Nov 2024': 'نوفمبر 2024', 'Brand identity': 'الهوية والتسويق', 'Marketing for developers · King Khalid University': 'تسويق للمطورين · جامعة الملك خالد',
 'Sep 2024': 'سبتمبر 2024', 'AI applications': 'تطبيقات الذكاء الاصطناعي', '12-hour workshop · Fihm.ai': 'ورش 12 ساعة · مجموعة فِهم',
 'Aug 2024': 'أغسطس 2024', 'E-commerce': 'التجارة الإلكترونية', "Bootcamp · Monsha'at": 'معسكر · منشآت',
 'Tuwaiq Academy (Satr)': 'أكاديمية طويق (منصة سطر)',
 'Dec 2023': 'ديسمبر 2023', 'Online course · Great Learning Academy': 'دورة عن بعد · Great Learning',
 "Let's build something": 'خلنا نبني شي',
 'Write to Ahmed': 'راسل أحمد',
 'Email gets the fastest answer. The CV is one page and up to date.': 'الإيميل أسرع طريقة للرد. السيرة الذاتية صفحة واحدة ومحدّثة.',
 'WhatsApp': 'واتساب',
 '© 2026 Ahmed Alizzi': '© 2026 أحمد العزي', 'Back to top ↑': 'للأعلى ↑',
 # attributes
 'Main': 'الرئيسية', 'Tools and strengths': 'الأدوات ونقاط القوة', 'Results in numbers': 'النتائج بالأرقام',
 'LunaNav: the Moon with a panel on water ice in south pole craters': 'LunaNav: القمر مع لوحة عن الجليد في فوهات القطب الجنوبي',
 'The smart parking 3D campus view': 'عرض ثلاثي الأبعاد للحرم في نظام المواقف',
 'Al-Rasid home screen with a live list of reports': 'شاشة الراصد الرئيسية بقائمة البلاغات',
 'Bahar fish market home screen': 'الشاشة الرئيسية لسوق بحّار',
 'Bawsala home page: find your major, in Arabic': 'الصفحة الرئيسية لبوصلة',
 "Terminal showing Ahmed's stack and test results": 'طرفية تعرض أدوات أحمد ونتائج الاختبارات',
}

src = io.open('index.html', encoding='utf-8').read()
head, body = src.split('<body>', 1)

AR.update({
 'Built with Claude': 'صنعتها مع Claude',
 'Apps I built with Claude': 'تطبيقات بنيتها مع Claude',
 'I bring the idea and the details, build it with Claude as my coding partner, then test and refine it until it works. Two 3D apps from that workflow.': 'أجيب الفكرة والتفاصيل، وأبنيها مع Claude كشريك في البرمجة، ثم أجربها وأعدّلها لين تشتغل صح. هذان تطبيقان ثلاثيا الأبعاد من هذي الطريقة.',
 'Workout log and 3D anatomy': 'سجل التمارين والتشريح ثلاثي الأبعاد',
 'Log sets, weights and reps, keep a history, and see the muscles each exercise works on a 3D body you can turn: main, helping and stabilising muscles in different colours.': 'تسجّل المجموعات والأوزان والعدات وتحفظ سجلك، وتشوف العضلات اللي يشغلها كل تمرين على جسم ثلاثي الأبعاد تقدر تدوّره: الأساسية والمساعدة والمثبّتة كل وحدة بلون.',
 'Room studio 3D': 'استوديو الغرفة ثلاثي الأبعاد',
 'Plan a real room in 3D before buying anything: layout, lighting, measurements and notes, with every piece of furniture placed to scale.': 'تخطط غرفة حقيقية بالأبعاد الثلاثة قبل ما تشتري شيء: التوزيع والإضاءة والمقاسات والملاحظات، وكل قطعة أثاث بمقاسها.',
 'Web app': 'تطبيق ويب',
 'Workout app showing a 3D body with the back muscles highlighted': 'تطبيق التمارين يعرض جسماً ثلاثي الأبعاد وعضلات الظهر ملوّنة',
 '3D model of a room with beds, a desk, a sofa and a TV': 'نموذج ثلاثي الأبعاد لغرفة فيها سريران ومكتب وكنبة وتلفزيون',
})

AR.update({
 'Services': 'خدماتي',
 'Taking new projects · open to junior roles': 'أستقبل مشاريع جديدة · ومتاح للوظائف',
 'Start a project': 'ابدأ مشروعك',
 'For businesses and founders': 'لأصحاب المتاجر والشركات',
 'Need a website that brings you': 'تبي موقع يجيب لك',
 'customers': 'عملاء',
 '?': '؟',
 'I build fast, mobile-first websites and web apps for shops, clinics, startups and personal brands in Saudi Arabia. Arabic and English, ready for Google search from day one.': 'أبني مواقع وتطبيقات ويب سريعة ومصممة للجوال أول، للمتاجر والعيادات والمشاريع الناشئة والحسابات الشخصية في السعودية. بالعربي والإنجليزي، وجاهزة لبحث قوقل من أول يوم.',
 'Landing page': 'صفحة هبوط',
 'One page that explains your offer and turns visitors into WhatsApp messages or orders. Ready in days, not months.': 'صفحة وحدة تشرح عرضك وتحوّل الزوار إلى رسائل واتساب أو طلبات. جاهزة خلال أيام، مو شهور.',
 'Arabic and English': 'عربي وإنجليزي',
 'Built for phones first': 'مصممة للجوال أول',
 'WhatsApp and order buttons': 'أزرار واتساب وطلب',
 'Business website': 'موقع لنشاطك التجاري',
 'A full site for your shop, clinic or company: services, photos, location and contact, set up so people find you on Google.': 'موقع كامل لمتجرك أو عيادتك أو شركتك: الخدمات والصور والموقع والتواصل، ومجهّز عشان الناس يلقونك في قوقل.',
 'Up to 6 pages': 'حتى 6 صفحات',
 'Google search set-up': 'تهيئة لمحركات البحث',
 'Maps and visitor stats': 'خرائط قوقل وإحصائيات الزوار',
 'Web app or AI tool': 'تطبيق ويب أو أداة ذكاء اصطناعي',
 'Bookings, dashboards, internal tools, or an AI assistant that answers from your own data.': 'حجوزات، لوحات بيانات، أدوات داخلية، أو مساعد ذكي يرد من بياناتك أنت.',
 'Log-in and database': 'تسجيل دخول وقاعدة بيانات',
 'Dashboards and reports': 'لوحات وتقارير',
 'AI features': 'مزايا ذكاء اصطناعي',
 'Ask about this': 'اسأل عنها',
 'Talk': 'نتكلم',
 'Tell me the idea on WhatsApp, even if it is rough.': 'قل لي فكرتك في الواتساب، حتى لو كانت مبدئية.',
 'Quote': 'عرض السعر',
 'You get the scope, timeline and price before any work starts.': 'يوصلك المطلوب والمدة والسعر قبل ما نبدأ أي شغل.',
 'Build': 'التنفيذ',
 'You see progress every few days and ask for changes.': 'تشوف التقدم كل كم يوم وتطلب التعديلات.',
 'Launch': 'الإطلاق',
 'Live link, handover and help after launch.': 'رابط شغال، وتسليم كامل، ودعم بعد الإطلاق.',
 'Start a project on WhatsApp': 'ابدأ مشروعك في الواتساب',
 'Free first chat · reply within a day': 'الاستشارة الأولى مجانية · الرد خلال يوم',
 'For a project, WhatsApp gets the fastest answer. For jobs, email and the CV.': 'للمشاريع، الواتساب أسرع رد. وللوظائف، الإيميل والسيرة الذاتية.',
})

AR.update({
 "I'm Ahmed Alizzi, a Computer Science (AI) student graduating in January 2027. With my teams I've won three hackathons, including": 'أنا أحمد العزي، طالب علوم حاسب (مسار الذكاء الاصطناعي) وتخرجي في يناير 2027. فزت مع فرقي في ثلاث هاكاثونات، منها',
 'Three hackathon wins,': 'فوز في ثلاث هاكاثونات،',
 'NASA Space Apps Challenge, Jazan · Global Nominee, one of 30 from Saudi Arabia': 'هاكاثون ناسا لتطبيقات الفضاء، جازان · ترشيح عالمي ضمن 30 من السعودية',
 '2nd place': 'المركز الثاني',
 'Digital Innovation hackathon · Deanship of HR and Technology': 'هاكاثون الابتكار الرقمي · عمادة الموارد البشرية والتقنية',
})

AR.update({  # shorter copy, Dec 2026
 "I build web and AI products you can open and use. Three hackathon wins so far, including": 'أبني منتجات ويب وذكاء اصطناعي تفتحها وتستخدمها على طول. فزت بثلاث هاكاثونات حتى الآن، منها',
 'Finds the safest landing site near the lunar south pole from real NASA elevation and sunlight data. 1st of 45 teams in Jazan, and a Global Nominee.': 'يختار أأمن موقع هبوط قرب القطب الجنوبي للقمر من بيانات ناسا الحقيقية للتضاريس والشمس. المركز الأول من 45 فريقاً في جازان، وترشيح عالمي.',
 'QR parking permits for people with disabilities: web and mobile apps, an admin dashboard and a barrier that reads the code. Our graduation project.': 'تصاريح مواقف بـ QR لذوي الإعاقة: تطبيق ويب وجوال، ولوحة إدارة، وبوابة تقرأ الرمز. مشروع تخرجنا.',
 'Photograph an environmental problem and it reaches the right authority. Built for Ghaith Volunteer Team.': 'صوّر المشكلة البيئية وتوصل للجهة المسؤولة. بنيته لفريق غيث التطوعي.',
 'Fishermen and buyers on one screen: the catch, the seller and the delivery.': 'الصياد والمشتري في شاشة وحدة: الصيد والبائع والتوصيل.',
 'Helps high school students pick a major: an interest test, majors side by side and an admission score estimate. An initiative I led in Bedar Incubator.': 'تساعد طلاب الثانوي يختارون تخصصهم: اختبار ميول، ومقارنة تخصصين، وتقدير نسبة القبول. مبادرة قدتها في حاضنة بدار.',
 'Two 3D apps I designed and built with Claude as my coding partner.': 'تطبيقان ثلاثيا الأبعاد صممتهما وبنيتهما مع Claude شريكاً في البرمجة.',
 'Looking for': 'أبحث عن',
 'A junior developer, AI or data role: remote, or in Jeddah, Makkah or Jazan.': 'وظيفة مطوّر مبتدئ أو ذكاء اصطناعي أو بيانات: عن بُعد، أو في جدة أو مكة أو جازان.',
 'Qatra team in Bedar Incubator, with Idris Mohamed and Abdulaziz Musalli. A free workshop for 72 high school students.': 'فريق قطرة في حاضنة بدار، مع إدريس محمد وعبدالعزيز مصلي. ورشة مجانية لـ 72 طالب ثانوي.',
 'Ghaith Volunteer Team, tech section. 500+ attendees.': 'فريق غيث التطوعي، القسم التقني. أكثر من 500 حاضر.',
 "Jazan Book Fair, the Hajj farewell with Ghaith and Jazan University's graduation ceremony (72 certified hours).": 'معرض جازان للكتاب، وتوديع الحجاج مع غيث، وحفل تخرج جامعة جازان (72 ساعة موثقة).',
 'and the courses that count.': 'والدورات اللي تفرق.',
 "Got an idea? Let's talk.": 'عندك فكرة؟ خلنا نتكلم.',
 'Tell me what you want to build. WhatsApp gets the fastest answer; for jobs, email and the CV.': 'قل لي وش تبي تبني. الواتساب أسرع رد، وللوظائف الإيميل والسيرة الذاتية.',
})

AR.update({
    'I build web and AI products you can open and use.': 'أبني منتجات ويب وذكاء اصطناعي تفتحها وتستخدمها.',
    ' at NASA Space Apps 2026 Jazan.': ' في هاكاثون ناسا لتطبيقات الفضاء 2026 بجازان.',
    'Picks the safest Moon landing site from real NASA data. 1st of 45, Global Nominee.': 'يختار أأمن موقع هبوط على القمر من بيانات ناسا الحقيقية. الأول من 45، ومرشّح عالمي.',
    'QR parking permits for people with disabilities, with a barrier that reads the code.': 'تصاريح مواقف بـQR لذوي الإعاقة، مع بوابة تقرأ الرمز.',
    'Snap an environmental problem and it reaches the right authority.': 'صوّر المشكلة البيئية وتوصل للجهة المسؤولة.',
    'For Ghaith': 'لفريق غيث',
    'The catch, the seller and the delivery on one screen.': 'الصيد والبائع والتوصيل في شاشة وحدة.',
    'Helps high school students choose a major. An initiative I led.': 'تساعد طلاب الثانوي يختارون تخصصهم. مبادرة قدتها.',
    '72 students': '72 طالباً',
    'With': 'مع',
    'Student opportunities platform with an admin dashboard.': 'منصة فرص للطلاب مع لوحة تحكم.',
    'Medical imaging dashboard. I built the main screen.': 'لوحة للتصوير الطبي. بنيت الشاشة الرئيسية.',
    'Students buy, sell and swap books and services.': 'الطلاب يبيعون ويشترون ويتبادلون الكتب والخدمات.',
    'Offline Android task manager with stats.': 'مدير مهام أندرويد يشتغل بدون إنترنت، مع إحصائيات.',
    'Secure student records app, with three classmates.': 'نظام آمن لسجلات الطلاب، مع ثلاثة من زملائي.',
    'Log your sets and see the muscles each exercise works on a 3D body.': 'سجّل تمارينك وشوف العضلات اللي يشغلها كل تمرين على جسم ثلاثي الأبعاد.',
    'Plan a real room in 3D, every piece of furniture to scale.': 'خطط غرفتك الحقيقية بالأبعاد الثلاثية، وكل قطعة أثاث بمقاسها.',
    'Ghaith Youth Association.': 'جمعية غيث الشبابية.',
    'Bedar Association.': 'جمعية بدار.',
    'Bedar Incubator.': 'حاضنة بدار.',
    'Volunteering': 'التطوع',
    'Coding Forum (500+), Jazan Book Fair, graduation ceremony.': 'ملتقى البرمجة (500+)، معرض جازان للكتاب، حفل التخرج.',
    'Jazan University · graduating Jan 2027.': 'جامعة جازان · التخرج يناير 2027.',
    'WhatsApp for a quick reply, email for jobs.': 'واتساب للرد السريع، والإيميل للوظائف.',
})

AR.update({
    'Fast websites and web apps, in Arabic and English.': 'مواقع وتطبيقات ويب سريعة، بالعربي والإنجليزي.',
    'One page that turns visitors into orders.': 'صفحة وحدة تحوّل الزوار إلى طلبات.',
    'A full site that people find on Google.': 'موقع كامل يلقاه الناس في قوقل.',
    'Bookings, dashboards or an AI assistant.': 'حجوزات، لوحات تحكم، أو مساعد ذكاء اصطناعي.',
})

AR.update({
    'Helps high school students choose a major. 1st place in Bedar Incubator.': 'تساعد طلاب الثانوي يختارون تخصصهم. المركز الأول في حاضنة بدار.',
    '1st place': 'المركز الأول',
    'Bedar Incubator · 1st place.': 'حاضنة بدار · المركز الأول.',
    'Bawsala, Qatra team · Bedar Incubator for youth workers': 'بوصلة، فريق قطرة · حاضنة بدار للعاملين مع الشباب',
    'Four wins,': 'فزت أربع مرات،',
    'Dec 2026': 'ديسمبر 2026',
})

def tr_text(m):
    raw = m.group(1); t = raw.strip()
    if t in AR:
        lead = raw[:len(raw) - len(raw.lstrip())]; trail = raw[len(raw.rstrip()):]
        return '>' + lead + AR[t] + trail + '<'
    return m.group(0)

parts = re.split(r'(<script.*?</script>)', body, flags=re.S)
for i in range(0, len(parts), 2):
    p = re.sub(r'>([^<>]+)<', tr_text, parts[i])
    p = re.sub(r'(alt|aria-label|title)="([^"]*)"', lambda m: f'{m.group(1)}="{AR.get(m.group(2), m.group(2))}"', p)
    p = p.replace('<i>↗</i>', '<i>↖</i>')
    parts[i] = p
body = ''.join(parts)

from urllib.parse import quote as _q
for _en,_ar in [('Hi Ahmed, I saw your website and I want a landing page.','السلام عليكم أحمد، شفت موقعك وأبي صفحة هبوط.'),
  ('Hi Ahmed, I saw your website and I want a business website.','السلام عليكم أحمد، شفت موقعك وأبي موقع لنشاطي التجاري.'),
  ('Hi Ahmed, I saw your website and I have an idea for a web app.','السلام عليكم أحمد، شفت موقعك وعندي فكرة تطبيق ويب.'),
  ('Hi Ahmed, I saw your website and I want to start a project.','السلام عليكم أحمد، شفت موقعك وأبي أبدأ مشروع.')]:
    body = body.replace(_q(_en), _q(_ar))

head = head.replace('<html lang="en">', '<html lang="ar" dir="rtl">')
head = re.sub(r'<title>.*?</title>', '<title>أحمد العزي · مطوّر ويب وذكاء اصطناعي من جازان</title>', head)
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="أحمد العزي، مطوّر ويب وذكاء اصطناعي في جازان. أصمم مواقع وصفحات هبوط وتطبيقات ويب سريعة للمتاجر والشركات بالعربي والإنجليزي. المركز الأول في هاكاثون ناسا لتطبيقات الفضاء 2026 بجازان.">', head)
head = head.replace('Websites and web apps for businesses in Saudi Arabia. 1st of 45 teams at NASA Space Apps 2026 Jazan.', 'مواقع وتطبيقات ويب للمتاجر والشركات في السعودية. المركز الأول من 45 فريقاً في هاكاثون ناسا بجازان.')
head = head.replace('<link rel="icon"', '<link rel="alternate" hreflang="en" href="index.html">\n<link rel="icon"')
body = body.replace('<a class="nav__lang" href="ar.html" hreflang="ar" lang="ar" title="العربية">عربي</a>',
                    '<a class="nav__lang" href="index.html" hreflang="en" lang="en" title="English">EN</a>')
body = body.replace('<span class="word">وذكاء اصطناعي، من</span>', '<span class="word">وذكاء اصطناعي،</span>').replace('<span class="word"><em>جازان</em>', '<span class="word">من <em>جازان</em>')
io.open('ar.html', 'w', encoding='utf-8').write(head + '<body>' + body)

left = [t for t in re.findall(r'>([^<>]+)<', re.sub(r'<script.*?</script>', '', body, flags=re.S)) if re.search('[A-Za-z]{4,}', t.strip()) and t.strip() not in AR]
print('ar.html written; untranslated with Latin words:', sorted(set(x.strip() for x in left)))
