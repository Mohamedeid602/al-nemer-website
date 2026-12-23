/* SAMPLE DATA ONLY. The backend replaces this file; ids and field names follow it.
   Money stays 0,000 until the company sends real figures. */
window.NEMER = {
  nations: { 174: ['الفلبين', 'philippines'], 300: ['إثيوبيا', 'ethiopia'], 100: ['الهند', 'india'], 299: ['باكستان', 'pakistan'] },
  jobs: { 1: 'عاملة منزلية', 5: 'سائق خاص', 6: 'طباخة منزلية', 7: 'عامل منزلي', 9: 'ممرضة منزلية', 10: 'مزارع منزلي' },
  types: {
    estqdam: { name: 'استقدام عمالة', tag: 'استقدام', cost: 'التكلفة شاملة الضريبة', act: 'اطلب الاستقدام', img: 'cut-recruitment', h: ['اختر من', 'يناسب بيتك'], p: 'تصفّح السير الذاتية، وحدّد المهنة والجنسية والخبرة، ثم احجز السيرة المناسبة لأسرتك.' },
    egar: { name: 'تأجير شهري', tag: 'تأجير شهري', cost: 'تبدأ الباقة من', act: 'احجز بالإيجار', img: 'cut-monthly', h: ['عاملة في بيتك', 'بعقد شهري'], p: 'اختر العاملة، ثم الباقة والعنوان، وأكّد طلبك في ثلاث خطوات.' },
    transfer: { name: 'نقل خدمات', tag: 'نقل خدمات', cost: 'تكاليف نقل الخدمات', act: 'اطلب نقل الخدمات', img: 'cut-transfer', h: ['عمالة داخل المملكة', 'جاهزة للنقل'], p: 'اختر من السير المتاحة لنقل الخدمات، ويتابع معك فريقنا الإجراءات والمستندات.' }
  },
  packages: [{ id: 1, name: 'باقة شهر', duration: 'شهر واحد' }, { id: 2, name: 'باقة ٣ أشهر', duration: 'ثلاثة أشهر' }, { id: 3, name: 'باقة ٦ أشهر', duration: 'ستة أشهر' }],
  agents: [{ id: 1, name: 'مسؤول خدمة العملاء ١' }, { id: 2, name: 'مسؤول خدمة العملاء ٢' }, { id: 3, name: 'مسؤول خدمة العملاء ٣' }],
  /* pic: image, width %, left %, top % inside the arch */
  workers: [
    { id: 101, cv: 'AN/101', name: 'ماريا', nation: 174, job: 1, age: 29, exp: 1, faith: 'غير مسلمة', status: 'عازبة', kids: 0, tall: 160, kg: 55, edu: 'ثانوي', types: ['estqdam', 'egar'], skills: ['التنظيف', 'الكوي', 'الغسيل', 'رعاية الأطفال'], past: [['السعودية', 'عاملة منزلية', 'سنتان']], pic: ['bust-philippines', 100, 0, 17] },
    { id: 102, cv: 'AN/102', name: 'هانا', nation: 300, job: 1, age: 26, exp: 0, faith: 'مسلمة', status: 'عازبة', kids: 0, tall: 165, kg: 57, edu: 'ثانوي', types: ['estqdam', 'transfer'], skills: ['التنظيف', 'الغسيل', 'رعاية الرضّع'], past: [], pic: ['bust-ethiopia', 100, 0, 17] },
    { id: 103, cv: 'AN/103', name: 'راجيش', nation: 100, job: 5, age: 41, exp: 1, faith: 'غير مسلم', status: 'متزوج', kids: 2, tall: 172, kg: 76, edu: 'ثانوي', types: ['estqdam', 'transfer'], skills: ['قيادة السيارات العائلية', 'توصيل المدارس', 'العناية بالسيارة'], past: [['الهند', 'سائق خاص', 'ست سنوات']], pic: ['bust-india', 100, 0, 17] },
    { id: 104, cv: 'AN/104', name: 'بلال', nation: 299, job: 7, age: 30, exp: 0, faith: 'مسلم', status: 'أعزب', kids: 0, tall: 176, kg: 72, edu: 'متوسط', types: ['estqdam'], skills: ['تنظيف الأحواش', 'أعمال الصيانة البسيطة', 'المناولة'], past: [], pic: ['bust-pakistan', 100, 0, 17] },
    { id: 105, cv: 'AN/105', name: 'سلام', nation: 300, job: 6, age: 34, exp: 1, faith: 'مسلمة', status: 'متزوجة', kids: 1, tall: 168, kg: 63, edu: 'ثانوي', types: ['estqdam', 'egar', 'transfer'], skills: ['الطبخ العربي', 'تجهيز الضيافة', 'ترتيب المطبخ'], past: [['السعودية', 'طباخة منزلية', 'ثلاث سنوات']], pic: ['cut-monthly', 235, -64, 12] },
    { id: 106, cv: 'AN/106', name: 'جوان', nation: 174, job: 9, age: 32, exp: 1, faith: 'غير مسلمة', status: 'عازبة', kids: 0, tall: 163, kg: 56, edu: 'دبلوم تمريض', types: ['estqdam', 'egar'], skills: ['رعاية كبار السن', 'متابعة الأدوية', 'الإسعافات الأولية'], past: [['الفلبين', 'ممرضة منزلية', 'أربع سنوات']], pic: ['cut-recruitment', 235, -75, 10] },
    { id: 107, cv: 'AN/107', name: 'أرجون', nation: 100, job: 7, age: 33, exp: 1, faith: 'غير مسلم', status: 'متزوج', kids: 1, tall: 175, kg: 74, edu: 'ثانوي', types: ['estqdam', 'transfer'], skills: ['استقبال الضيوف', 'التنظيف', 'ترتيب المجالس'], past: [['الهند', 'عامل منزلي', 'ثلاث سنوات']], pic: ['cut-transfer', 235, -69, 13] },
    { id: 108, cv: 'AN/108', name: 'سمير', nation: 100, job: 5, age: 45, exp: 1, faith: 'مسلم', status: 'متزوج', kids: 3, tall: 170, kg: 78, edu: 'متوسط', types: ['estqdam', 'transfer'], skills: ['قيادة السيارات العائلية', 'معرفة الطرق', 'توصيل المدارس'], past: [['السعودية', 'سائق خاص', 'خمس سنوات']], pic: ['hero-driver', 115, -7, 0] }
  ]
};
