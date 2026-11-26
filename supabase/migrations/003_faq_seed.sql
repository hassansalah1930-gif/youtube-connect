-- YouTube Connect - FAQ Seed Data
-- Version: 1.0.0

INSERT INTO public.faq (question_ar, answer_ar, question_en, answer_en, category, display_order, is_active) VALUES
-- General FAQs
('ما هي منصة YouTube Connect؟', 'YouTube Connect منصة مجانية تجمع أصحاب قنوات YouTube في مكان واحد لتسهيل اكتشاف القنوات الجديدة والوصول لجمهور مهتم.', 'What is YouTube Connect?', 'YouTube Connect is a free platform that brings YouTube channel owners together in one place to facilitate discovering new channels and reaching interested audiences.', 'general', 1, true),

('هل المنصة مجانية بالكامل؟', 'نعم، المنصة مجانية 100% ولا توجد أي رسوم خفية أو اشتراكات مدفوعة.', 'Is the platform completely free?', 'Yes, the platform is 100% free with no hidden fees or paid subscriptions.', 'general', 2, true),

('هل أحتاج لإنشاء حساب لإضافة قناتي؟', 'لا، يمكنك إضافة قناتك مباشرة دون الحاجة لتسجيل دخول أو إنشاء حساب.', 'Do I need to create an account to add my channel?', 'No, you can add your channel directly without logging in or creating an account.', 'general', 3, true),

('كيف تعمل المنصة؟', 'تقوم بإرسال بيانات قناتك عبر نموذج بسيط، وبعد مراجعتها والموافقة عليها، تظهر في دليل القنوات ليراها الزوار ويكتشفوا محتواك.', 'How does the platform work?', 'You submit your channel data through a simple form. After review and approval, it appears in the channels directory for visitors to discover your content.', 'general', 4, true),

-- Submission FAQs
('ما المعلومات المطلوبة لإضافة قناة؟', 'اسم القناة، رابط القناة، الوصف، التصنيف، صورة القناة، اسم المالك، الدولة، اللغة، وبيانات تواصل اختيارية (بريد، واتساب، فيسبوك، انستجرام).', 'What information is required to add a channel?', 'Channel name, URL, description, category, channel image, owner name, country, language, and optional contact info (email, WhatsApp, Facebook, Instagram).', 'submission', 5, true),

('كم تستغرق عملية المراجعة؟', 'تتم المراجعة عادة خلال 24-48 ساعة. ستتلقى إشعاراً عند الموافقة أو الرفض.', 'How long does the review process take?', 'Review typically takes 24-48 hours. You will be notified upon approval or rejection.', 'submission', 6, true),

('هل يمكن إضافة قناة غير مدرجة في التصنيفات؟', 'نعم، يمكنك اختيار تصنيف "أخرى" إذا لم تجد تصنيفاً مناسباً لقناتك.', 'Can I add a channel not listed in categories?', 'Yes, you can select "Other" category if you don\'t find a suitable category for your channel.', 'submission', 7, true),

('ماذا يحدث إذا تم رفض قناتي؟', 'ستتلقى سبب الرفض، ويمكنك تعديل البيانات وإعادة الإرسال مرة أخرى.', 'What happens if my channel is rejected?', 'You will receive the rejection reason, and you can modify the data and resubmit.', 'submission', 8, true),

('هل يمكنني تعديل بياناتي بعد الإرسال؟', 'بعد الإرسال، لا يمكنك التعديل مباشرة. تواصل معنا عبر نموذج التواصل لطلب التعديلات.', 'Can I modify my data after submission?', 'After submission, you cannot modify directly. Contact us via the contact form to request modifications.', 'submission', 9, true),

-- Moderation FAQs
('ما معايير الموافقة على القنوات؟', 'يجب أن تكون القناة نشطة على YouTube، ولها محتوى أصلي، وتتبع سياسات YouTube، ولا تنتهك حقوق الملكية أو تحتوي على محتوى ضار.', 'What are the approval criteria for channels?', 'The channel must be active on YouTube, have original content, follow YouTube policies, and not violate copyright or contain harmful content.', 'moderation', 10, true),

('هل تشترط المنصة الاشتراك المتبادل؟', 'لا، المنصة لا تشترط أي اشتراك متبادل أو إثبات اشتراك في قنوات أخرى.', 'Does the platform require mutual subscription?', 'No, the platform does not require any mutual subscription or proof of subscription to other channels.', 'moderation', 11, true),

('ماذا تعني "قناة مميزة"؟', 'القنوات المميزة هي قنوات يختارها فريق الإدارة لعرضها في الصفحة الرئيسية بناءً على جودة المحتوى والتنوع.', 'What does "Featured Channel" mean?', 'Featured channels are selected by the admin team to display on the homepage based on content quality and diversity.', 'moderation', 12, true),

-- Technical FAQs
('كيف أبلغ عن قناة مخالفة؟', 'اضغط على زر "الإبلاغ" في بطاقة القناة أو صفحة التفاصيل، واملأ نموذج البلاغ بالسبب والتفاصيل.', 'How do I report a violating channel?', 'Click the "Report" button on the channel card or detail page, and fill out the report form with reason and details.', 'technical', 13, true),

('هل يمكنني البحث عن قنوات محددة؟', 'نعم، يوفر دليل القنوات بحثاً نصياً وفلاتر للتصنيف والدولة واللغة مع ترتيب متعدد.', 'Can I search for specific channels?', 'Yes, the channels directory provides text search and filters for category, country, language with multiple sorting options.', 'technical', 14, true),

('هل تدعم المنصة اللغة العربية والإنجليزية؟', 'نعم، المنصة تدعم اللغتين العربية (RTL) والإنجليزية (LTR) بشكل كامل مع تبديل فوري.', 'Does the platform support Arabic and English?', 'Yes, the platform fully supports both Arabic (RTL) and English (LTR) with instant switching.', 'technical', 15, true),

('هل تعمل المنصة على الهاتف المحمول؟', 'نعم، المنصة مصممة بتقنية Responsive Design وتعمل بشكل ممتاز على جميع الأجهزة: كمبيوتر، لابتوب، تابلت، وهواتف.', 'Does the platform work on mobile?', 'Yes, the platform is built with Responsive Design and works excellently on all devices: desktop, laptop, tablet, and mobile.', 'technical', 16, true);

-- Verify insertion
SELECT question_ar, question_en, category, display_order FROM public.faq ORDER BY category, display_order;