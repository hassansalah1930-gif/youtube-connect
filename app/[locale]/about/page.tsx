import { Metadata } from "next";
import { Youtube, Users, Globe, Shield, Heart, Zap, Target, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useLanguage } from "@/components/providers/language-provider";
import { getAdminClient } from "@/lib/supabase/admin";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'عن المنصة - YouTube Connect' : 'About - YouTube Connect',
    description: locale === 'ar'
      ? 'تعرف على منصة YouTube Connect، مهمتنا، رؤيتنا، وقيمنا.'
      : 'Learn about YouTube Connect, our mission, vision, and values.',
  };
}

const VALUES = [
  { icon: Heart, title_ar: 'مجانية بالكامل', title_en: 'Completely Free', desc_ar: 'لا رسوم، لا اشتراكات، لا تكاليف خفية', desc_en: 'No fees, no subscriptions, no hidden costs' },
  { icon: Users, title_ar: 'مفتوحة للجميع', title_en: 'Open to All', desc_ar: 'أي شخص يمكنه إضافة قناته دون حساب أو تسجيل دخول', desc_en: 'Anyone can add their channel without account or login' },
  { icon: Shield, title_ar: 'جودة المحتوى', title_en: 'Content Quality', desc_ar: 'مراجعة يدوية لضمان جودة القنوات المعروضة', desc_en: 'Manual review to ensure quality of displayed channels' },
  { icon: Globe, title_ar: 'احترام الخصوصية', title_en: 'Privacy Respect', desc_ar: 'لا نجمع بيانات حساسة ولا نشارك بيانات المستخدمين', desc_en: 'We don\'t collect sensitive data or share user data' },
  { icon: Target, title_ar: 'دعم التنوع', title_en: 'Diversity Support', desc_ar: 'نرحب بجميع أنواع المحتوى النظيف والمفيد', desc_en: 'We welcome all types of clean and useful content' },
  { icon: Zap, title_ar: 'تطوير مستمر', title_en: 'Continuous Development', desc_ar: 'نعمل باستمرار على تحسين المنصة وإضافة ميزات جديدة', desc_en: 'We constantly work on improving the platform and adding features' },
];

const TEAM = [
  { name: 'فريق التطوير', role_ar: 'مطورين ومصممين', role_en: 'Developers & Designers', desc_ar: 'فريق من عشاق التقنية يعمل على بناء المنصة', desc_en: 'A team of tech enthusiasts building the platform' },
  { name: 'مجتمع صناع المحتوى', role_ar: 'شركاء ومستشارون', role_en: 'Partners & Advisors', desc_ar: 'صناع محتوى يوتيوب يساهمون في تطوير المنصة', desc_en: 'YouTube creators contributing to platform development' },
];

export default async function AboutPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();

  // Get stats for credibility
  let stats = { totalChannels: 0, totalCategories: 0, totalCountries: 0 };
  try {
    const admin = getAdminClient();
    const [{ count: channels }, { count: categories }, { count: countries }] = await Promise.all([
      admin.from('channels').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      admin.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true),
      admin.from('channels').select('country', { count: 'exact', head: true }).eq('status', 'approved'),
    ]);
    stats = { totalChannels: channels || 0, totalCategories: categories || 0, totalCountries: countries || 0 };
  } catch (error) {
    console.error('Error fetching stats:', error);
  }

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-28 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-youtube-500/10 px-4 py-1.5 text-sm font-medium text-youtube-400 mb-6">
            <Youtube className="h-4 w-4" />
            <span>{locale === 'ar' ? 'منصة مجانية لصناع المحتوى' : 'Free Platform for Creators'}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            {locale === 'ar' ? 'عن منصة YouTube Connect' : 'About YouTube Connect'}
          </h1>
          <p className="text-lg sm:text-xl text-navy-200/80 max-w-3xl mx-auto">
            {locale === 'ar'
              ? 'منصة مجانية تجمع صناع محتوى يوتيوب في مكان واحد لتسهيل اكتشاف القنوات الجديدة والوصول لجمهور مهتم.'
              : 'A free platform bringing YouTube creators together to facilitate discovering new channels and reaching interested audiences.'
            }
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6">
                {locale === 'ar' ? 'مهمتنا' : 'Our Mission'}
              </h2>
              <div className="space-y-4 text-lg text-muted-foreground">
                <p>
                  {locale === 'ar'
                    ? 'نسعى لتسهيل اكتشاف قنوات يوتيوب الجديدة والمتنوعة، ومساعدة صناع المحتوى على الوصول لجمهور مهتم بمحتواهم دون أي رسوم أو تعقيدات.'
                    : 'We aim to facilitate discovering new and diverse YouTube channels, and help content creators reach audiences interested in their content without any fees or complications.'
                  }
                </p>
                <p>
                  {locale === 'ar'
                    ? 'نؤمن بأن كل صانع محتوى يستحق الفرصة للوصول لجمهوره، وكل مشاهد يستحق اكتشاف محتوى يناسبه.'
                    : 'We believe every content creator deserves the chance to reach their audience, and every viewer deserves to discover content that suits them.'
                  }
                </p>
              </div>
            </div>
            <div className="bg-gradient-to-br from-navy-900 to-youtube-600 rounded-2xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">{locale === 'ar' ? 'رؤيتنا' : 'Our Vision'}</h3>
              <p className="text-navy-200 text-lg">
                {locale === 'ar'
                  ? 'أن نصبح المرجع الأول لاكتشاف قنوات يوتيوب العربية والعالمية، وبناء مجتمع مترابط من صناع المحتوى والمشاهدين.'
                  : 'To become the primary reference for discovering Arabic and international YouTube channels, building a connected community of creators and viewers.'
                }
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              {locale === 'ar' ? 'قيمنا' : 'Our Values'}
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              {locale === 'ar' ? 'المبادئ التي نلتزم بها في بناء وتشغيل المنصة' : 'The principles we commit to in building and operating the platform'}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map((value, index) => (
              <Card key={index} className="h-full border-l-4 border-primary">
                <CardContent className="p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                    <value.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-2">
                    {locale === 'ar' ? value.title_ar : value.title_en}
                  </h3>
                  <p className="text-muted-foreground">
                    {locale === 'ar' ? value.desc_ar : value.desc_en}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="section bg-navy-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-youtube-400 mb-2">
                {stats.totalChannels.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US')}+
              </div>
              <p className="text-navy-200">{locale === 'ar' ? 'قناة منشورة' : 'Published Channels'}</p>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                {stats.totalCategories}+
              </div>
              <p className="text-navy-200">{locale === 'ar' ? 'تصنيف متنوع' : 'Diverse Categories'}</p>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-navy-200 mb-2">
                {stats.totalCountries}+
              </div>
              <p className="text-navy-200">{locale === 'ar' ? 'دولة ممثلة' : 'Represented Countries'}</p>
            </div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold text-youtube-400 mb-2">
                100%
              </div>
              <p className="text-navy-200">{locale === 'ar' ? 'مجانية' : 'Free'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
              {locale === 'ar' ? 'فريق العمل' : 'Our Team'}
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              {locale === 'ar' ? 'فريق من عشاق التقنية وصناع المحتوى يعمل على تطوير المنصة' : 'A team of tech enthusiasts and content creators working on the platform'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {TEAM.map((member, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-8">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary mx-auto mb-4">
                    <Users className="h-10 w-10" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                  <p className="text-primary font-medium mb-3">
                    {locale === 'ar' ? member.role_ar : member.role_en}
                  </p>
                  <p className="text-muted-foreground">
                    {locale === 'ar' ? member.desc_ar : member.desc_en}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-gradient-to-r from-navy-900 to-navy-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            {locale === 'ar' ? 'هل تريد الانضمام إلينا؟' : 'Want to Join Us?'}
          </h2>
          <p className="text-navy-200 mb-8 max-w-2xl mx-auto">
            {locale === 'ar'
              ? 'سواء كنت صانع محتوى تبحث عن جمهور، أو مشاهد يبحث عن محتوى جديد، منصتنا مفتوحة للجميع.'
              : 'Whether you\'re a creator looking for an audience, or a viewer looking for new content, our platform is open to everyone.'
            }
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="xl" variant="youtube" className="w-full sm:w-auto">
              <Youtube className="h-5 w-5 mr-2" />
              {locale === 'ar' ? 'أضف قناتك الآن' : 'Add Your Channel Now'}
            </Button>
            <Button size="xl" variant="outline" className="w-full sm:w-auto bg-transparent border-white/20 text-white hover:bg-white/10">
              {locale === 'ar' ? 'استكشف القنوات' : 'Explore Channels'}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}