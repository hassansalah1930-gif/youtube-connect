import { Metadata } from "next";
import { Search, ChevronDown, ChevronUp, CheckCircle, Youtube, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/providers/language-provider";
import { getAdminClient } from "@/lib/supabase/admin";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'الأسئلة الشائعة - YouTube Connect' : 'FAQ - YouTube Connect',
    description: locale === 'ar'
      ? 'إجابات سريعة لأكثر الأسئلة تكراراً حول منصة YouTube Connect.'
      : 'Quick answers to the most common questions about YouTube Connect.',
  };
}

const FAQ_CATEGORIES = [
  { id: 'general', label_ar: 'عام', label_en: 'General', icon: HelpCircle },
  { id: 'submission', label_ar: 'إضافة قناة', label_en: 'Adding Channel', icon: Youtube },
  { id: 'moderation', label_ar: 'المراجعة والموافقة', label_en: 'Review & Approval', icon: CheckCircle },
  { id: 'technical', label_ar: 'تقني', label_en: 'Technical', icon: HelpCircle },
];

async function getFAQData() {
  try {
    const admin = getAdminClient();

    const { data: faqs, error } = await admin
      .from('faq')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });

    if (error) throw error;

    // Group by category
    const grouped: Record<string, any[]> = {};
    (faqs || []).forEach(faq => {
      const cat = faq.category || 'general';
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(faq);
    });

    return grouped;
  } catch (error) {
    console.error('Error fetching FAQs:', error);
    return {};
  }
}

function FAQItem({ question, answer, index }: { question: string; answer: string; index: number }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="border-b last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full py-4 flex items-center justify-between text-left rtl:text-right focus:outline-none"
        aria-expanded={open}
        aria-controls={`faq-answer-${index}`}
      >
        <span className="font-medium text-foreground pr-4">{question}</span>
        {open ? <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />}
      </button>
      <div
        id={`faq-answer-${index}`}
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <p className="pb-4 text-muted-foreground">{answer}</p>
      </div>
    </div>
  );
}

export default async function FAQPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();
  const groupedFAQs = await getFAQData();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('all');

  const filteredCategories = Object.entries(groupedFAQs).filter(([catId, faqs]) => {
    if (activeCategory !== 'all' && catId !== activeCategory) return false;
    if (!searchQuery) return true;
    return faqs.some(faq =>
      (locale === 'ar' ? faq.question_ar : faq.question_en).toLowerCase().includes(searchQuery.toLowerCase()) ||
      (locale === 'ar' ? faq.answer_ar : faq.answer_en).toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-28 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {t('الأسئلة الشائعة', 'Frequently Asked Questions')}
          </h1>
          <p className="text-lg text-navy-200/80 max-w-2xl mx-auto">
            {t('إجابات سريعة لأكثر الأسئلة تكراراً', 'Quick answers to the most common questions')}
          </p>
        </div>
      </section>

      {/* Search & Categories */}
      <section className="section bg-background">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {/* Search */}
          <div className="relative mb-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground rtl:left-auto rtl:right-4" />
            <Input
              type="search"
              placeholder={t('ابحث في الأسئلة...', 'Search questions...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 rtl:pl-4 rtl:pr-12"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8" role="tablist">
            <button
              role="tab"
              aria-selected={activeCategory === 'all'}
              onClick={() => setActiveCategory('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeCategory === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-accent'
              }`}
            >
              {t('الكل', 'All')}
            </button>
            {FAQ_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                role="tab"
                aria-selected={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${
                  activeCategory === cat.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-accent'
                }`}
              >
                <cat.icon className="h-4 w-4" />
                {locale === 'ar' ? cat.label_ar : cat.label_en}
              </button>
            ))}
          </div>

          {/* FAQ Content */}
          <div className="space-y-0">
            {filteredCategories.length === 0 ? (
              <div className="text-center py-12">
                <Search className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  {t('لا توجد أسئلة مطابقة', 'No matching questions')}
                </h3>
                <p className="text-muted-foreground">
                  {t('جرب تغيير كلمات البحث أو اختر فئة أخرى', 'Try changing your search terms or select a different category')}
                </p>
              </div>
            ) : (
              filteredCategories.map(([catId, faqs]) => (
                <div key={catId} className="space-y-0">
                  {activeCategory !== 'all' || filteredCategories.length > 1 ? (
                    <h3 className="text-xl font-semibold text-foreground mb-4 pb-2 border-b">
                      {FAQ_CATEGORIES.find(c => c.id === catId) ? (locale === 'ar' ? FAQ_CATEGORIES.find(c => c.id === catId)!.label_ar : FAQ_CATEGORIES.find(c => c.id === catId)!.label_en) : catId}
                    </h3>
                  ) : null}
                  <div className="space-y-0">
                    {faqs.map((faq, index) => (
                      <FAQItem
                        key={faq.id}
                        question={locale === 'ar' ? faq.question_ar : faq.question_en}
                        answer={locale === 'ar' ? faq.answer_ar : faq.answer_en}
                        index={index}
                      />
                    ))}
                  </div>
                </div>
              ))}
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-navy-900 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t('لم تجد إجابتك؟', 'Didn\'t Find Your Answer?')}
          </h2>
          <p className="text-navy-200 mb-6 max-w-2xl mx-auto">
            {t('تواصل معنا وسنكون سعداء بمساعدتك', 'Contact us and we\'ll be happy to help')}
          </p>
          <a href={`/${locale}/contact`}>
            <Button size="lg" variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10">
              {t('تواصل معنا', 'Contact Us')}
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}

// Need React for useState
import * as React from "react";